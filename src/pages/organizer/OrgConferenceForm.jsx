import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation } from '@tanstack/react-query';
import { conferenceAPI, categoryAPI } from '../../services/api';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import './OrgConferenceForm.css';

const STEPS = ['Thông tin cơ bản', 'Cài đặt', 'Xem lại'];

const toLocalDateTimeInput = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  const tzOffset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
};

export default function OrgConferenceForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [step, setStep] = useState(0);
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: {
      title: '', description: '', platform: 'zoom', language: 'vi', timezone: 'Asia/Ho_Chi_Minh',
      is_free: true, start_date: '', end_date: '', max_attendees: '',
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryAPI.getAll().then((r) => r.data.data),
  });

  const { data: existing } = useQuery({
    queryKey: ['conference-edit', id],
    queryFn: () => conferenceAPI.getById(id).then((r) => r.data.data),
    enabled: isEdit,
  });

  useEffect(() => {
    if (existing) {
      const d = existing;
      reset({
        title: d.title, description: d.description || '', platform: d.platform,
        language: d.language, timezone: d.timezone, is_free: d.is_free,
        start_date: toLocalDateTimeInput(d.start_date),
        end_date: toLocalDateTimeInput(d.end_date),
        category_id: d.category_id || '', max_attendees: d.max_attendees || '',
        meeting_url: d.meeting_url || '',
      });
    }
  }, [existing, reset]);

  const mutation = useMutation({
    mutationFn: (data) => isEdit ? conferenceAPI.update(id, data) : conferenceAPI.create(data),
    onSuccess: (res) => {
      toast.success(isEdit ? 'Cập nhật thành công!' : 'Tạo hội thảo thành công!');
      navigate(`/organizer/conferences/${res.data.data.id || id}`);
    },
    onError: (e) => {
      const fieldError = e.response?.data?.errors?.[0]?.message;
      toast.error(fieldError || e.response?.data?.message || 'Có lỗi xảy ra');
    },
  });

  const onSubmit = (data) => {
    const startDate = new Date(data.start_date);
    const endDate = new Date(data.end_date);
    console.log(startDate, endDate);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      toast.error('Ngày bắt đầu/kết thúc không hợp lệ');
      return;
    }

    if (startDate.getTime() < Date.now() + 60 * 1000) {
      toast.error('Ngày bắt đầu phải lớn hơn thời điểm hiện tại ít nhất 1 phút');
      return;
    }

    if (endDate.getTime() <= startDate.getTime()) {
      toast.error('Ngày kết thúc phải lớn hơn ngày bắt đầu');
      return;
    }

    const payload = {
      ...data,
      max_attendees: data.max_attendees ? parseInt(data.max_attendees) : null,
      is_free: data.is_free === true || data.is_free === 'true',
      category_id: data.category_id || null,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
    };

    mutation.mutate(payload);
  };

  const formValues = watch();

  return (
    <div className="org-conference-form-page max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/organizer/conferences')} className="p-2 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <h1 className="page-title">{isEdit ? 'Chỉnh sửa hội thảo' : 'Tạo hội thảo mới'}</h1>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={i} className={clsx('flex items-center gap-2', i < STEPS.length - 1 ? 'flex-1' : '')}>
            <div className={clsx('w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 transition-all',
              i < step ? 'bg-success text-white' : i === step ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-500')}>
              {i < step ? <Check size={14} /> : i + 1}
            </div>
            <span className={clsx('text-sm font-medium', i === step ? 'text-primary-600' : 'text-gray-400')}>{s}</span>
            {i < STEPS.length - 1 && <div className="flex-1 h-px bg-gray-200 ml-2" />}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Step 0: Basic info */}
        {step === 0 && (
          <div className="card p-6 space-y-5">
            <div>
              <label className="label">Tên hội thảo *</label>
              <input type="text" className={`input ${errors.title ? 'border-red-300' : ''}`}
                placeholder="VD: Vietnam Tech Summit 2025"
                {...register('title', { required: 'Tên hội thảo là bắt buộc', minLength: { value: 3, message: 'Ít nhất 3 ký tự' } })} />
              {errors.title && <p className="form-error">{errors.title.message}</p>}
            </div>

            <div>
              <label className="label">Mô tả</label>
              <textarea rows={4} className="input resize-none" placeholder="Mô tả về hội thảo..."
                {...register('description')} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Ngày bắt đầu *</label>
                <input type="datetime-local" className={`input ${errors.start_date ? 'border-red-300' : ''}`}
                  {...register('start_date', { required: 'Bắt buộc' })} />
                {errors.start_date && <p className="form-error">{errors.start_date.message}</p>}
              </div>
              <div>
                <label className="label">Ngày kết thúc *</label>
                <input type="datetime-local" className={`input ${errors.end_date ? 'border-red-300' : ''}`}
                  {...register('end_date', { required: 'Bắt buộc' })} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Nền tảng *</label>
                <select className="input" {...register('platform')}>
                  <option value="zoom">Zoom</option>
                  <option value="google_meet">Google Meet</option>
                  <option value="jitsi">Jitsi</option>
                  <option value="other">Khác</option>
                </select>
              </div>
              <div>
                <label className="label">Danh mục</label>
                <select className="input" {...register('category_id')}>
                  <option value="">-- Chọn danh mục --</option>
                  {categories?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="label">Link phòng họp</label>
              <input type="url" className="input" placeholder="https://zoom.us/j/..."
                {...register('meeting_url')} />
            </div>
          </div>
        )}

        {/* Step 1: Settings */}
        {step === 1 && (
          <div className="card p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Ngôn ngữ</label>
                <select className="input" {...register('language')}>
                  <option value="vi">Tiếng Việt</option>
                  <option value="en">English</option>
                </select>
              </div>
              <div>
                <label className="label">Múi giờ</label>
                <select className="input" {...register('timezone')}>
                  <option value="Asia/Ho_Chi_Minh">Asia/Ho_Chi_Minh (GMT+7)</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Giới hạn người tham dự</label>
              <input type="number" className="input" placeholder="Bỏ trống = không giới hạn"
                min={1} {...register('max_attendees')} />
            </div>

            <div>
              <label className="label">Loại vé</label>
              <div className="flex gap-3">
                {[{ v: true, l: 'Miễn phí' }, { v: false, l: 'Có phí' }].map(({ v, l }) => (
                  <label key={l} className={clsx('flex-1 flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all',
                    String(watch('is_free')) === String(v) ? 'border-primary-400 bg-primary-50' : 'border-gray-200')}>
                    <input type="radio" value={String(v)} className="sr-only"
                      {...register('is_free')} />
                    <span className="text-sm font-medium">{l}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Review */}
        {step === 2 && (
          <div className="card p-6 space-y-4">
            <h3 className="font-semibold text-gray-800">Xem lại thông tin</h3>
            <ReviewRow label="Tên hội thảo" value={formValues.title} />
            <ReviewRow label="Ngày bắt đầu" value={formValues.start_date} />
            <ReviewRow label="Ngày kết thúc" value={formValues.end_date} />
            <ReviewRow label="Nền tảng" value={formValues.platform?.toUpperCase()} />
            <ReviewRow label="Ngôn ngữ" value={formValues.language?.toUpperCase()} />
            <ReviewRow label="Loại vé" value={formValues.is_free === true || formValues.is_free === 'true' ? 'Miễn phí' : 'Có phí'} />
            {formValues.max_attendees && <ReviewRow label="Giới hạn" value={`${formValues.max_attendees} người`} />}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <button type="button" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}
            className="btn-secondary disabled:opacity-0">
            <ArrowLeft size={16} /> Quay lại
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={() => setStep(step + 1)} className="btn-primary">
              Tiếp theo <ArrowRight size={16} />
            </button>
          ) : (
            <button type="submit" disabled={mutation.isPending} className="btn-primary">
              {mutation.isPending ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Tạo hội thảo'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function ReviewRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-gray-800">{value || '—'}</span>
    </div>
  );
}
