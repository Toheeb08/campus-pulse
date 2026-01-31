
import { supabase } from './adminAuthService';

export interface AdminPost {
  id?: string;
  title: string;
  slug: string;
  content: string;
  category: string;
  status: 'draft' | 'published';
  featured_image_url?: string;
  author_id?: string;
  deleted?: boolean;
}

export const adminPostService = {
  getPosts: async (filters?: { status?: string, category?: string, search?: string }) => {
    let query = supabase
      .from('posts')
      .select('*, profiles(email)')
      .eq('deleted', false)
      .order('created_at', { ascending: false });

    if (filters?.status) query = query.eq('status', filters.status);
    if (filters?.category && filters.category !== 'all') query = query.eq('category', filters.category);
    if (filters?.search) query = query.ilike('title', `%${filters.search}%`);

    return await query;
  },

  getPostById: async (id: string) => {
    return await supabase.from('posts').select('*').eq('id', id).single();
  },

  createPost: async (post: AdminPost) => {
    const { data: { user } } = await supabase.auth.getUser();
    return await supabase.from('posts').insert({
      ...post,
      author_id: user?.id,
      updated_at: new Date().toISOString()
    });
  },

  updatePost: async (id: string, post: Partial<AdminPost>) => {
    return await supabase.from('posts').update({
      ...post,
      updated_at: new Date().toISOString()
    }).eq('id', id);
  },

  deletePost: async (id: string) => {
    // Soft delete
    return await supabase.from('posts').update({ deleted: true }).eq('id', id);
  },

  uploadImage: async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `post-images/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('post-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('post-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  }
};
