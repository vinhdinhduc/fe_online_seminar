import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { sessionAPI, qaAPI } from '../../services/api';
import { useSessionSocket } from '../../hooks/useSocket';
import { useAuth } from '../../hooks/useAuth';
import { MessageSquare, BarChart2, Users, Send, ThumbsUp, CheckCircle, ChevronLeft, Clock, Smile, ExternalLink } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import { formatRelative } from '../../utils';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import './LiveSession.css';

const QUICK_EMOJIS = ['😀', '😂', '😍', '👏', '🔥', '👍', '🙏', '🎉', '❤️', '🤝'];
const IFRAME_BLOCKED_HOSTS = [
  'meet.google.com',
  'zoom.us',
  'teams.microsoft.com',
  'webex.com',
  'discord.com',
];

function getMeetingHost(url) {
  if (!url) return '';
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
}

function isLikelyIframeBlocked(url) {
  const host = getMeetingHost(url);
  if (!host) return false;
  return IFRAME_BLOCKED_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
}

function formatDuration(ms) {
  if (!ms || ms <= 0) return '00:00';

  const totalSec = Math.floor(ms / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function LiveSession() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('qa');
  const [qaList, setQaList] = useState([]);
  const [polls, setPolls] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [participantCount, setParticipantCount] = useState(0);
  const [qaInput, setQaInput] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [selectedPollOptions, setSelectedPollOptions] = useState({});
  const [votingPollId, setVotingPollId] = useState(null);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [externalMeetingMode, setExternalMeetingMode] = useState(false);

  const chatEndRef = useRef(null);
  const videoPaneRef = useRef(null);
  const emojiPickerRef = useRef(null);

  const { data: session, isLoading } = useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => sessionAPI.getById(sessionId).then((r) => r.data.data),
  });

  const { data: access } = useQuery({
    queryKey: ['session-access', sessionId],
    queryFn: () => sessionAPI.getAccess(sessionId).then((r) => r.data.data),
  });

  const { data: initialQA } = useQuery({
    queryKey: ['session-qa', sessionId],
    queryFn: () => sessionAPI.getQA(sessionId).then((r) => r.data.data),
  });

  const { data: initialPolls } = useQuery({
    queryKey: ['session-polls', sessionId],
    queryFn: () => sessionAPI.getPolls(sessionId).then((r) => r.data.data),
  });

  useEffect(() => {
    if (initialQA) setQaList(initialQA);
  }, [initialQA]);

  useEffect(() => {
    if (initialPolls) setPolls(initialPolls);
  }, [initialPolls]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onFullscreenChanged = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', onFullscreenChanged);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChanged);
  }, []);

  useEffect(() => {
    if (!emojiOpen) return undefined;

    const onMouseDown = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setEmojiOpen(false);
      }
    };

    document.addEventListener('mousedown', onMouseDown);
    return () => document.removeEventListener('mousedown', onMouseDown);
  }, [emojiOpen]);

  const { emit } = useSessionSocket(sessionId, {
    'qa:new':          (q) => setQaList((prev) => [q, ...prev]),
    'qa:updated':      (d) => setQaList((prev) => prev.map((q) => q.id === d.id ? { ...q, vote_count: d.vote_count } : q)),
    'qa:answered':     (d) => setQaList((prev) => prev.map((q) => q.id === d.id ? { ...q, ...d } : q)),
    'poll:start':      (p) => { setPolls((prev) => [p, ...prev]); toast('📊 Poll mới bắt đầu!'); },
    'poll:results':    (d) => setPolls((prev) => prev.map((p) => p.id === d.pollId ? { ...p, options: d.results } : p)),
    'poll:end':        (d) => setPolls((prev) => prev.map((p) => p.id === d.pollId ? { ...p, is_active: false, options: d.results } : p)),
    'chat:message':    (m) => { setChatMessages((prev) => [...prev, m]); chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); },
    'participant:count': ({ count }) => setParticipantCount(count),
    'session:ended':   () => { toast('Phiên đã kết thúc'); navigate('/my-registrations'); },
  });

  const sortedQaList = useMemo(
    () => [...qaList].sort((a, b) => {
      const voteDiff = (b?.vote_count || 0) - (a?.vote_count || 0);
      if (voteDiff !== 0) return voteDiff;

      return new Date(b?.created_at || 0).getTime() - new Date(a?.created_at || 0).getTime();
    }),
    [qaList],
  );

  const activeChatUsers = useMemo(() => {
    const map = new Map();
    chatMessages.forEach((msg) => {
      if (msg?.sender?.id && !map.has(msg.sender.id)) {
        map.set(msg.sender.id, msg.sender);
      }
    });
    return [...map.values()];
  }, [chatMessages]);

  const countdownInfo = useMemo(() => {
    const startMs = session?.start_time ? new Date(session.start_time).getTime() : null;
    const endMs = session?.end_time ? new Date(session.end_time).getTime() : null;

    if (!startMs || !endMs) {
      return { label: 'Chưa có lịch phiên', tone: 'text-gray-400' };
    }

    if (nowMs < startMs) {
      return {
        label: `Bắt đầu sau ${formatDuration(startMs - nowMs)}`,
        tone: 'text-amber-300',
      };
    }

    if (nowMs <= endMs) {
      return {
        label: `Kết thúc sau ${formatDuration(endMs - nowMs)}`,
        tone: 'text-emerald-300',
      };
    }

    return { label: 'Phiên đã kết thúc', tone: 'text-gray-400' };
  }, [nowMs, session?.start_time, session?.end_time]);

  const meetingUrl = access?.meeting_url || '';
  const likelyBlockedEmbed = useMemo(
    () => isLikelyIframeBlocked(meetingUrl),
    [meetingUrl],
  );

  const submitQA = async () => {
    if (!qaInput.trim()) return;

    try {
      await sessionAPI.submitQA(sessionId, {
        content: qaInput.trim(),
        isAnonymous,
      });
      setQaInput('');
      toast.success('Câu hỏi đã được gửi!');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Không thể gửi câu hỏi');
    }
  };

  const submitChat = () => {
    if (!chatInput.trim()) return;
    emit('chat:message', { sessionId, content: chatInput.trim(), messageType: 'text' });
    setChatInput('');
  };

  const handleUpvote = async (questionId) => {
    try {
      const res = await qaAPI.upvote(questionId);
      const newVoteCount = res.data?.data?.voteCount;
      if (newVoteCount !== undefined) {
        setQaList((prev) =>
          prev.map((q) => (q.id === questionId ? { ...q, vote_count: newVoteCount } : q)),
        );
      }
    } catch {}
  };

  const handleVotePoll = async (pollId) => {
    const optionId = selectedPollOptions[pollId];
    if (!optionId) {
      toast.error('Vui lòng chọn một phương án trước khi bình chọn');
      return;
    }

    setVotingPollId(pollId);
    try {
      await qaAPI.vote(pollId, optionId);
      setSelectedPollOptions((prev) => ({ ...prev, [pollId]: null }));
    } catch (e) { toast.error(e.response?.data?.message || 'Không thể bình chọn'); }
    finally {
      setVotingPollId(null);
    }
  };

  const toggleFullscreen = async () => {
    if (externalMeetingMode) {
      toast('Đang ở chế độ mở tab mới, không thể toàn màn hình trong trang này', { icon: 'ℹ️' });
      return;
    }

    if (!videoPaneRef.current) return;

    try {
      if (!document.fullscreenElement) {
        await videoPaneRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      toast.error('Trình duyệt không hỗ trợ toàn màn hình ở chế độ này');
    }
  };

  const openMeetingInNewTab = () => {
    if (!meetingUrl) {
      toast.error('Chưa có link phòng họp');
      return;
    }

    const popup = window.open(meetingUrl, '_blank', 'noopener,noreferrer');
    if (!popup) {
      toast.error('Trình duyệt đã chặn popup. Vui lòng cho phép popup và thử lại.');
      return;
    }

    setExternalMeetingMode(true);
    toast.success('Đã mở phòng họp ở tab mới. Bạn vẫn có thể tương tác tại trang này.');
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center"><div className="w-10 h-10 border-4 border-primary-100 border-t-primary-500 rounded-full animate-spin" /></div>;

  return (
    <div className="live-session-page h-screen flex flex-col bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-3 sm:px-4 py-3 flex items-center gap-3 sm:gap-4 shrink-0">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-gray-700">
          <ChevronLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{session?.title}</p>
          <p className="text-xs text-gray-400">{session?.conference?.title}</p>
        </div>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <span className="flex items-center gap-1.5 text-xs text-gray-300">
            <Clock size={14} className={countdownInfo.tone} />
            <span className={countdownInfo.tone}>{countdownInfo.label}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <Users size={14} /> {participantCount}
          </span>
          <span className="flex items-center gap-1 text-xs text-red-400 font-medium">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" /> LIVE
          </span>
          <button onClick={openMeetingInNewTab} className="btn-secondary btn-sm text-xs px-2.5 py-1.5">
            <ExternalLink size={13} /> Mở tab mới
          </button>
          <button onClick={toggleFullscreen} className="btn-ghost btn-sm text-xs px-2.5 py-1.5">
            {isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
          </button>
        </div>
      </header>

      <div className="md:hidden px-3 py-2 border-b border-gray-700 bg-gray-800 flex items-center justify-between text-xs">
        <span className={clsx('inline-flex items-center gap-1.5', countdownInfo.tone)}>
          <Clock size={13} /> {countdownInfo.label}
        </span>
        <div className="flex items-center gap-2">
          <button onClick={openMeetingInNewTab} className="text-xs inline-flex items-center gap-1.5 text-blue-300">
            <ExternalLink size={13} /> Mở phòng
          </button>
          <span className="text-gray-300 inline-flex items-center gap-1.5">
            <Users size={13} /> {participantCount}
          </span>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
        {/* Video area */}
        <div ref={videoPaneRef} className="flex-1 flex flex-col min-h-0 bg-black">
          <div className="relative bg-black h-[42vh] sm:h-[52vh] lg:h-full flex items-center justify-center">
            {meetingUrl && !externalMeetingMode ? (
              <iframe src={meetingUrl} className="w-full h-full" allow="camera;microphone;fullscreen" title="Meeting" />
            ) : meetingUrl && externalMeetingMode ? (
              <div className="text-center text-gray-300 px-6">
                <p className="text-lg font-semibold mb-2">Đang dùng chế độ tab mới</p>
                <p className="text-sm text-gray-400 mb-4">Phòng họp đã mở ở tab khác. Tab này tiếp tục dùng cho Q&A, Poll và Chat realtime.</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <button onClick={openMeetingInNewTab} className="btn-secondary btn-sm">
                    <ExternalLink size={14} /> Mở lại phòng họp
                  </button>
                  <button onClick={() => setExternalMeetingMode(false)} className="btn-ghost btn-sm">
                    Thử nhúng lại trong trang
                  </button>
                </div>
              </div>
            ) : session?.recording_url ? (
              <video
                src={session.recording_url}
                controls
                className="w-full h-full"
              />
            ) : (
              <div className="text-center text-gray-500">
                <p className="text-lg font-semibold mb-2">Đang chờ phòng họp...</p>
                <p className="text-sm">Link phòng họp sẽ sớm có mặt</p>
              </div>
            )}

            {meetingUrl && likelyBlockedEmbed && !externalMeetingMode && (
              <div className="absolute left-3 right-3 top-3 bg-amber-900/80 border border-amber-600/50 rounded-lg p-3 text-xs text-amber-100">
                <p className="font-semibold mb-1">Nền tảng này có thể chặn nhúng iframe.</p>
                <p className="text-amber-100/90">Nếu màn hình đen hoặc báo lỗi, hãy mở phòng ở tab mới và giữ tab này để tương tác.</p>
                <button onClick={openMeetingInNewTab} className="mt-2 inline-flex items-center gap-1.5 text-amber-200 hover:text-white">
                  <ExternalLink size={13} /> Mở phòng họp ở tab mới
                </button>
              </div>
            )}

            <button
              onClick={toggleFullscreen}
              className="absolute top-3 right-3 lg:hidden bg-gray-900/70 hover:bg-gray-900 text-white text-xs px-2.5 py-1.5 rounded-lg"
            >
              {isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
            </button>
          </div>
        </div>

        {/* Sidebar */}
        <div className="live-session-page__sidebar w-full lg:w-[360px] bg-gray-800 border-t lg:border-t-0 lg:border-l border-gray-700 flex flex-col shrink-0 min-h-0">
          {/* Tabs */}
          <div className="flex border-b border-gray-700 overflow-x-auto">
            {[
              { key: 'qa',   icon: MessageSquare, label: 'Q&A' },
              { key: 'poll', icon: BarChart2,     label: 'Poll' },
              { key: 'chat', icon: Send,          label: 'Chat' },
              { key: 'participants', icon: Users, label: 'Participants' },
            ].map(({ key, icon: Icon, label }) => (
              <button key={key} onClick={() => setActiveTab(key)}
                className={clsx('min-w-[90px] flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors',
                  activeTab === key ? 'text-primary-400 border-b-2 border-primary-400' : 'text-gray-500 hover:text-gray-300')}>
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>

          {/* Q&A Panel */}
          {activeTab === 'qa' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="px-3 py-2 border-b border-gray-700 text-xs text-gray-400">
                Sắp xếp theo lượt upvote
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {sortedQaList.length === 0 ? (
                  <p className="text-center text-gray-500 text-xs py-8">Chưa có câu hỏi nào</p>
                ) : sortedQaList.map((q) => (
                  <div key={q.id} className={clsx('rounded-xl p-3 text-sm', q.status === 'answered' ? 'bg-green-900/30 border border-green-700/30' : 'bg-gray-700')}>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-gray-200 flex-1">{q.content}</p>
                      <button onClick={() => handleUpvote(q.id)}
                        className="flex items-center gap-1 text-xs text-gray-400 hover:text-primary-400 shrink-0">
                        <ThumbsUp size={12} /> {q.vote_count}
                      </button>
                    </div>
                    {q.is_anonymous ? (
                      <p className="text-xs text-gray-500">Ẩn danh</p>
                    ) : (
                      <p className="text-xs text-gray-500">{q.asker?.full_name}</p>
                    )}
                    {q.answer && (
                      <div className="mt-2 pt-2 border-t border-green-700/30">
                        <p className="text-xs text-green-400 flex items-center gap-1 mb-1"><CheckCircle size={10} /> Đã trả lời</p>
                        <p className="text-xs text-gray-300">{q.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <div className="p-3 border-t border-gray-700 space-y-2">
                <textarea rows={2} value={qaInput} onChange={(e) => setQaInput(e.target.value)}
                  placeholder="Nhập câu hỏi của bạn..."
                  className="w-full bg-gray-700 text-sm text-white placeholder-gray-400 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), submitQA())} />
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs text-gray-400 cursor-pointer">
                    <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} className="rounded" />
                    Ẩn danh
                  </label>
                  <button onClick={submitQA} className="btn-sm bg-primary-600 text-white hover:bg-primary-500 px-3 py-1.5 text-xs rounded-lg flex items-center gap-1">
                    <Send size={12} /> Gửi
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Poll Panel */}
          {activeTab === 'poll' && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {polls.length === 0 ? (
                <p className="text-center text-gray-500 text-xs py-8">Chưa có poll nào</p>
              ) : polls.map((poll) => (
                <div key={poll.id} className="bg-gray-700 rounded-xl p-4">
                  <p className="text-sm font-medium text-white mb-3">{poll.question}</p>
                  {poll.is_active ? (
                    <div className="space-y-3">
                      {poll.options?.map((opt) => (
                        <label key={opt.id} className="flex items-center gap-2 p-2 rounded-lg bg-gray-600 hover:bg-gray-500 cursor-pointer">
                          <input
                            type="radio"
                            name={`poll-${poll.id}`}
                            checked={selectedPollOptions[poll.id] === opt.id}
                            onChange={() =>
                              setSelectedPollOptions((prev) => ({ ...prev, [poll.id]: opt.id }))
                            }
                          />
                          <span className="text-sm">{opt.text}</span>
                        </label>
                      ))}

                      <button
                        onClick={() => handleVotePoll(poll.id)}
                        disabled={!selectedPollOptions[poll.id] || votingPollId === poll.id}
                        className="btn-primary btn-sm w-full"
                      >
                        {votingPollId === poll.id ? 'Đang gửi bình chọn...' : 'Gửi bình chọn'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {poll.options?.map((opt) => (
                        <div key={opt.id}>
                          <div className="flex justify-between text-xs text-gray-400 mb-1">
                            <span>{opt.text}</span><span>{opt.percentage || 0}%</span>
                          </div>
                          <div className="h-2 bg-gray-600 rounded-full overflow-hidden">
                            <div className="h-full bg-primary-500 rounded-full transition-all"
                              style={{ width: `${opt.percentage || 0}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {!poll.is_active && <p className="text-xs text-gray-500 mt-2 text-center">Poll đã kết thúc</p>}
                </div>
              ))}
            </div>
          )}

          {/* Chat Panel */}
          {activeTab === 'chat' && (
            <div className="flex flex-col flex-1 overflow-hidden">
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={clsx('flex gap-2', msg.user_id === user?.id ? 'flex-row-reverse' : '')}>
                    <Avatar src={msg.sender?.avatar_url} name={msg.sender?.full_name} size="xs" className="shrink-0 mt-1" />
                    <div className={clsx('max-w-[80%] rounded-xl px-3 py-2 text-sm',
                      msg.user_id === user?.id ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-200')}>
                      {msg.user_id !== user?.id && <p className="text-xs font-medium mb-0.5 opacity-70">{msg.sender?.full_name}</p>}
                      <p>{msg.content}</p>
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <div className="p-3 border-t border-gray-700 relative" ref={emojiPickerRef}>
                <div className="flex gap-2">
                  <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Nhập tin nhắn..."
                    className="flex-1 bg-gray-700 text-sm text-white placeholder-gray-400 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), submitChat())} />

                  <button
                    onClick={() => setEmojiOpen((prev) => !prev)}
                    className="p-2 bg-gray-700 rounded-xl hover:bg-gray-600 transition-colors"
                    title="Chọn emoji"
                  >
                    <Smile size={16} />
                  </button>

                  <button onClick={submitChat} className="p-2 bg-primary-600 rounded-xl hover:bg-primary-500 transition-colors">
                    <Send size={16} />
                  </button>
                </div>

                {emojiOpen && (
                  <div className="absolute bottom-16 right-3 bg-gray-900 border border-gray-700 rounded-xl p-2 grid grid-cols-5 gap-1 shadow-xl z-10">
                    {QUICK_EMOJIS.map((emoji) => (
                      <button
                        key={emoji}
                        className="w-8 h-8 rounded-lg hover:bg-gray-700"
                        onClick={() => setChatInput((prev) => `${prev}${emoji}`)}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Participants Panel */}
          {activeTab === 'participants' && (
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              <div className="bg-gray-700 rounded-xl p-4">
                <p className="text-xs uppercase tracking-wide text-gray-400 mb-2">Trực tuyến</p>
                <p className="text-2xl font-semibold text-white">{participantCount}</p>
                <p className="text-xs text-gray-400 mt-1">Số người đang theo dõi phiên</p>
              </div>

              <div className="bg-gray-700 rounded-xl p-4">
                <p className="text-sm font-semibold mb-3">Diễn giả</p>
                {(session?.speakers || []).length === 0 ? (
                  <p className="text-xs text-gray-400">Chưa có diễn giả được gán cho phiên này</p>
                ) : (
                  <div className="space-y-3">
                    {(session?.speakers || []).map((speaker) => (
                      <div key={speaker.id} className="flex items-center gap-2.5">
                        <Avatar src={speaker.avatar_url} name={speaker.full_name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm text-gray-200 truncate">{speaker.full_name}</p>
                          <p className="text-xs text-gray-400">Speaker</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-gray-700 rounded-xl p-4">
                <p className="text-sm font-semibold mb-3">Người đang chat</p>
                {activeChatUsers.length === 0 ? (
                  <p className="text-xs text-gray-400">Chưa có người chat trong phiên</p>
                ) : (
                  <div className="space-y-3">
                    {activeChatUsers.map((u) => (
                      <div key={u.id} className="flex items-center gap-2.5">
                        <Avatar src={u.avatar_url} name={u.full_name} size="sm" />
                        <p className="text-sm text-gray-200 truncate">{u.full_name}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
