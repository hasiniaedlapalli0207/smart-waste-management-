import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import MapView from '../../components/MapView';
import { Upload, MapPin, Trash2, Send, Lightbulb, ClipboardList, Package, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTranslation } from 'react-i18next';

const wasteCategories = {
  recyclable: ['plastic', 'metal', 'glass', 'paper', 'e-waste'],
  'non-recyclable': ['organic', 'other'],
  donatable: ['clothes', 'books', 'furniture', 'food'],
};

const categoryEmojis = {
  plastic: '🥤', metal: '🔧', glass: '🪟', paper: '📄', 'e-waste': '💻',
  organic: '🍂', other: '📦', clothes: '👕', books: '📚', furniture: '🪑', food: '🍲',
};

const ReportWaste = () => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    title: '', description: '', wasteType: '', category: '', priority: 'medium',
    latitude: '', longitude: '', address: '',
  });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();

  const update = (field, value) => {
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'wasteType') updated.category = '';
      return updated;
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const processFiles = (filesArray) => {
    const newFiles = filesArray.slice(0, 5 - images.length);
    if (newFiles.length === 0 && filesArray.length > 0) {
      return toast.error('Maximum 5 images allowed');
    }
    
    setImages(prev => [...prev, ...newFiles]);
    setPreviews(prev => [...prev, ...newFiles.map(f => URL.createObjectURL(f))]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')));
  };

  const handleImages = (e) => {
    processFiles(Array.from(e.target.files));
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleLocationSelect = ({ lat, lng }) => {
    update('latitude', lat.toFixed(6));
    update('longitude', lng.toFixed(6));
    toast.success('Location marked successfully!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) return toast.error('Please enter title and description');
    if (!form.wasteType) return toast.error('Please select waste type');
    if (!form.latitude || !form.longitude) return toast.error('Please select a location on the map');

    setLoading(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => formData.append(key, form[key]));
      images.forEach(img => formData.append('images', img));

      await API.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Report submitted successfully! 🎉');
      navigate('/my-reports');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  const getSuggestion = () => {
    if (form.wasteType === 'donatable') return 'Great! This item can be redirected to someone in need.';
    if (form.wasteType === 'recyclable') return 'This waste can be processed at a recycling facility.';
    if (form.wasteType === 'non-recyclable') return 'This waste needs proper disposal. Thank you for reporting!';
    return null;
  };

  const renderProgress = () => (
    <div className="flex items-center justify-between mb-8">
      {[
        { num: 1, label: t('report.step1'), icon: ClipboardList },
        { num: 2, label: t('report.step2'), icon: ImageIcon },
        { num: 3, label: t('report.step3'), icon: MapPin }
      ].map((s, i) => (
        <div key={s.num} className="flex flex-col items-center relative z-10 flex-1">
          <button 
            type="button"
            onClick={() => setStep(s.num)}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
              step >= s.num 
                ? 'bg-primary text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                : 'bg-dark-700 text-dark-400'
            }`}
          >
            <s.icon className="w-5 h-5" />
          </button>
          <span className={`text-xs mt-2 font-medium ${step >= s.num ? 'text-primary' : 'text-dark-400'}`}>
            {s.label}
          </span>
          {i < 2 && (
            <div className={`absolute top-5 left-[50%] right-[-50%] h-[2px] -z-10 ${
              step > s.num ? 'bg-primary' : 'bg-dark-700'
            }`} />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="w-full max-w-5xl flex flex-col mx-auto py-4 animate-fade-in relative z-10 space-y-8">
      <div className="text-center mb-6">
        <h1 className="text-4xl font-black text-white tracking-tight">{t('report.title')}</h1>
        <p className="text-gray-400 mt-3 text-lg">{t('report.subtitle')}</p>
      </div>

      <div className="w-full bg-[#1e293b] p-8 md:p-12 rounded-3xl shadow-2xl border border-dark-700/60">
        {renderProgress()}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* STEP 1: Details */}
          <div className={step === 1 ? 'block animate-slide-right' : 'hidden'}>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">{t('report.basicInfo')}</h3>
                <p className="text-sm text-dark-400 mb-6">{t('report.basicInfoDesc')}</p>
                
                <div className="space-y-5">
                  <div className="form-group mb-0">
                    <label className="form-label text-dark-200">{t('report.incidentTitle')} <span className="text-danger">*</span></label>
                    <input type="text" className="form-input bg-dark-900/50 focus:bg-dark-900 border-dark-600/50" 
                      placeholder="e.g., Plastic waste dumped near Central Park"
                      value={form.title} onChange={e => update('title', e.target.value)} maxLength={100} />
                  </div>

                  <div className="form-group mb-0">
                    <label className="form-label text-dark-200">{t('report.description')} <span className="text-danger">*</span></label>
                    <textarea className="form-input bg-dark-900/50 focus:bg-dark-900 border-dark-600/50" 
                      placeholder="Provide specific details about the waste..."
                      value={form.description} onChange={e => update('description', e.target.value)} 
                      maxLength={500} rows={4} />
                    <div className="flex justify-between items-center mt-1">
                      <p className="text-xs text-dark-500">Be as descriptive as possible</p>
                      <p className="text-xs text-dark-500">{form.description.length}/500</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-dark-700/50">
                <h3 className="text-xl font-bold text-white mb-1 flex items-center gap-2">
                  {t('report.classification')}
                </h3>
                <p className="text-sm text-dark-400 mb-6">{t('report.classificationDesc')}</p>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  {[
                    { value: 'recyclable', label: t('report.recyclable'), icon: '♻️', activeClass: 'border-primary bg-primary/10 text-white', inactiveClass: 'border-dark-600 text-dark-300 hover:border-primary/50' },
                    { value: 'non-recyclable', label: t('report.nonRecyclable'), icon: '🚫', activeClass: 'border-danger bg-danger/10 text-white', inactiveClass: 'border-dark-600 text-dark-300 hover:border-danger/50' },
                    { value: 'donatable', label: t('report.donatable'), icon: '🎁', activeClass: 'border-accent bg-accent/10 text-white', inactiveClass: 'border-dark-600 text-dark-300 hover:border-accent/50' },
                  ].map(type => (
                    <button
                      key={type.value} type="button" onClick={() => update('wasteType', type.value)}
                      className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all duration-300 ${form.wasteType === type.value ? type.activeClass : type.inactiveClass}`}
                    >
                      <span className="text-2xl">{type.icon}</span>
                      <span className="text-sm font-semibold">{type.label}</span>
                    </button>
                  ))}
                </div>

                {getSuggestion() && (
                  <div className="flex items-center gap-3 p-4 rounded-xl bg-dark-700/50 border border-dark-600 mb-6 animate-fade-in shadow-inner">
                    <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                      <Lightbulb className="w-4 h-4 text-accent" />
                    </div>
                    <p className="text-sm text-dark-100">{getSuggestion()}</p>
                  </div>
                )}

                {form.wasteType && (
                  <div className="space-y-3 mb-6 animate-fade-in">
                    <label className="form-label text-dark-200">Specific Category</label>
                    <div className="flex flex-wrap gap-2">
                      {wasteCategories[form.wasteType]?.map(cat => (
                        <button key={cat} type="button" onClick={() => update('category', cat)}
                          className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                            form.category === cat ? 'border-primary bg-primary text-white shadow-lg shadow-primary/25' : 'border-dark-600 bg-dark-800 text-dark-300 hover:bg-dark-700'
                          }`}
                        >
                          {categoryEmojis[cat]} {cat.charAt(0).toUpperCase() + cat.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-3">
                  <label className="form-label text-dark-200">{t('report.priority')}</label>
                  <select className="form-input bg-dark-900/50 border-dark-600/50" value={form.priority} onChange={e => update('priority', e.target.value)}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button type="button" onClick={() => setStep(2)} className="btn btn-primary btn-lg px-8">
                  {t('common.continue')}
                </button>
              </div>
            </div>
          </div>

          {/* STEP 2: Images */}
          <div className={step === 2 ? 'block animate-slide-right' : 'hidden'}>
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">{t('report.uploadDocs')}</h3>
                <p className="text-sm text-dark-400 mb-6">Photos help teams locate and prepare for the cleanup</p>

                <div 
                  className={`w-full p-10 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all bg-dark-900/30 ${
                    isDragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-dark-500 hover:border-primary/50 hover:bg-dark-800/50'
                  }`}
                  onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                >
                  <div className="w-16 h-16 rounded-full bg-dark-700/80 flex items-center justify-center mb-4 text-dark-300">
                    <Upload className="w-8 h-8" />
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2">{t('report.uploadDesc')}</h4>
                  <p className="text-sm text-dark-400 text-center mb-6 max-w-sm">
                    Upload up to 5 clear images of the waste and surrounding area. Supported formats: JPG, PNG, WEBP.
                  </p>
                  
                  <label className="btn btn-secondary cursor-pointer">
                    Browse Files
                    <input type="file" className="hidden" accept="image/*" multiple onChange={handleImages} />
                  </label>
                </div>

                {previews.length > 0 && (
                  <div className="mt-8 space-y-3">
                    <h4 className="text-sm font-semibold text-white">Selected Images ({previews.length}/5)</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                      {previews.map((src, i) => (
                        <div key={i} className="relative aspect-square rounded-xl overflow-hidden group border border-dark-600">
                          <img src={src} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={`Upload ${i}`} />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button type="button" onClick={() => removeImage(i)}
                              className="w-8 h-8 bg-danger rounded-full flex items-center justify-center hover:bg-danger-light transform hover:scale-110 transition-all">
                              <Trash2 className="w-4 h-4 text-white" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-4 border-t border-dark-700/50 mt-8">
                <button type="button" onClick={() => setStep(1)} className="btn btn-ghost">{t('common.back')}</button>
                <button type="button" onClick={() => setStep(3)} className="btn btn-primary btn-lg px-8">
                  {t('common.continue')}
                </button>
              </div>
            </div>
          </div>

          {/* STEP 3: Location & Submit */}
          <div className={step === 3 ? 'block animate-slide-right' : 'hidden'}>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{t('report.pinpoint')}</h3>
                    <p className="text-sm text-dark-400">Click on the map to set the exact coordinates</p>
                  </div>
                  {(form.latitude && form.longitude) && (
                    <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-semibold flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> Location Pinned
                    </div>
                  )}
                </div>

                <div className="rounded-2xl overflow-hidden border border-dark-600 shadow-lg relative h-[350px]">
                  <MapView height="100%" selectable onLocationSelect={handleLocationSelect} />
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="form-group mb-0">
                    <label className="form-label text-xs uppercase tracking-wider text-dark-400">Latitude</label>
                    <input type="text" className="form-input bg-dark-900/50 font-mono text-sm" value={form.latitude} readOnly placeholder="0.000000" />
                  </div>
                  <div className="form-group mb-0">
                    <label className="form-label text-xs uppercase tracking-wider text-dark-400">Longitude</label>
                    <input type="text" className="form-input bg-dark-900/50 font-mono text-sm" value={form.longitude} readOnly placeholder="0.000000" />
                  </div>
                </div>

                <div className="form-group mt-6">
                  <label className="form-label text-dark-200">{t('report.address')}</label>
                  <input type="text" className="form-input bg-dark-900/50 focus:bg-dark-900 border-dark-600/50" 
                    placeholder="e.g., Behind the old library building"
                    value={form.address} onChange={e => update('address', e.target.value)} />
                </div>
              </div>

              <div className="flex justify-between pt-6 border-t border-dark-700/50 mt-8">
                <button type="button" onClick={() => setStep(2)} className="btn btn-ghost disabled:opacity-50" disabled={loading}>{t('common.back')}</button>
                <button type="submit" disabled={loading || !form.latitude} className="btn btn-primary btn-lg shadow-[0_0_20px_rgba(16,185,129,0.4)] px-10 relative overflow-hidden group">
                  <span className="relative z-10 flex items-center gap-2">
                    {loading ? (
                      t('common.submitting')
                    ) : (
                      <>
                        <Send className="w-5 h-5 -mt-0.5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> 
                        {t('common.submit')}
                      </>
                    )}
                  </span>
                  <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                </button>
              </div>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default ReportWaste;
