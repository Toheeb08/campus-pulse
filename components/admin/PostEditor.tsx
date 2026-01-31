
import React, { useState, useEffect } from 'react';
import { adminPostService, AdminPost } from '../../services/adminPostService';

interface PostEditorProps {
  postId: string | null;
  onSave: () => void;
  onCancel: () => void;
}

const PostEditor: React.FC<PostEditorProps> = ({ postId, onSave, onCancel }) => {
  const [formData, setFormData] = useState<AdminPost>({
    title: '',
    slug: '',
    content: '',
    category: 'General',
    status: 'draft',
    featured_image_url: ''
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  useEffect(() => {
    if (postId) {
      setLoading(true);
      adminPostService.getPostById(postId).then(({ data, error }) => {
        if (!error && data) {
          setFormData(data);
          setImagePreview(data.featured_image_url);
        }
        setLoading(false);
      });
    }
  }, [postId]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s-]+/g, '-');
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData(prev => ({ 
      ...prev, 
      title, 
      slug: postId ? prev.slug : generateSlug(title) 
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // Local preview
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);

      // Upload
      const url = await adminPostService.uploadImage(file);
      setFormData(prev => ({ ...prev, featured_image_url: url }));
    } catch (err) {
      alert('Upload failed: ' + (err as any).message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (postId) {
        await adminPostService.updatePost(postId, formData);
      } else {
        await adminPostService.createPost(formData);
      }
      onSave();
    } catch (err) {
      alert('Save failed: ' + (err as any).message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 text-center text-slate-400 font-bold italic animate-pulse">Loading Content...</div>;

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">{postId ? 'Edit Article' : 'Compose News'}</h2>
          <p className="text-slate-500 text-sm">{postId ? 'Modify an existing bulletin' : 'Draft a new verified campus report'}</p>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={onCancel} className="px-6 py-2.5 bg-white border border-slate-200 text-slate-500 font-bold rounded-xl hover:bg-slate-50 transition-all text-xs uppercase tracking-widest">Discard</button>
          <button 
            onClick={handleSubmit}
            disabled={saving}
            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-black rounded-xl shadow-lg shadow-emerald-600/20 transition-all uppercase tracking-widest text-xs"
          >
            {saving ? 'Syncing...' : postId ? 'Update Post' : 'Publish Bulletin'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Headline</label>
            <input 
              type="text" 
              required
              value={formData.title}
              onChange={handleTitleChange}
              className="w-full px-6 py-4 rounded-2xl border border-slate-200 focus:border-emerald-500 outline-none transition-all text-xl font-bold text-slate-900"
              placeholder="e.g. JAMB Announces 2025 Cut-off Marks"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Permlink Slug</label>
              <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
                <span className="text-slate-400 text-xs font-medium mr-1">/</span>
                <input 
                  type="text" 
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                  className="bg-transparent outline-none text-xs font-bold text-slate-600 w-full"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Classification</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-6 py-3 rounded-2xl border border-slate-200 focus:border-emerald-500 outline-none bg-white text-sm font-bold text-slate-700 appearance-none"
              >
                <option value="General">General News</option>
                <option value="JAMB">JAMB</option>
                <option value="ASUU">ASUU</option>
                <option value="Admission">Admission</option>
                <option value="Scholarship">Scholarship</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 ml-1">Featured Imagery</label>
            <div className="relative group">
              <div className="h-64 rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center overflow-hidden transition-all group-hover:border-emerald-300">
                {imagePreview ? (
                  <img src={imagePreview} className="w-full h-full object-cover" alt="Preview" />
                ) : (
                  <>
                    <svg className="w-12 h-12 text-slate-300 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Select Image Asset</p>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={handleImageUpload}
                />
              </div>
              {imagePreview && (
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-2 rounded-xl border border-white/20 shadow-lg text-[10px] font-black uppercase tracking-widest text-slate-600">
                  Update Asset
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">Article Content (Markdown Enabled)</label>
            <textarea 
              required
              rows={15}
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              className="w-full px-8 py-6 rounded-3xl border border-slate-200 focus:border-emerald-500 outline-none transition-all text-slate-700 leading-relaxed font-medium bg-slate-50/30"
              placeholder="Paste or write the full news analysis here..."
            />
          </div>
        </div>

        <div className="bg-emerald-50 p-8 rounded-[2.5rem] border border-emerald-100 flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <span className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Publish Status</span>
            <div className="flex bg-white p-1 rounded-xl border border-emerald-100 shadow-sm">
              <button 
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, status: 'draft' }))}
                className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${formData.status === 'draft' ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
              >
                Draft
              </button>
              <button 
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, status: 'published' }))}
                className={`px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${formData.status === 'published' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-emerald-600'}`}
              >
                Public
              </button>
            </div>
          </div>
          <div className="text-[10px] text-emerald-700 font-bold max-w-xs text-right opacity-60 italic">
            {formData.status === 'published' ? 'Live updates will appear on campuspulse.ng instantly.' : 'Saved as draft. Only visible to operators.'}
          </div>
        </div>
      </form>
    </div>
  );
};

export default PostEditor;
