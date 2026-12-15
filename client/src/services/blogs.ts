import api from './api';
import type { BlogCreateRequest, BlogResponse } from '@/types';

export const getBlogs = async (search?: string): Promise<BlogResponse[]> => {
  const response = await api.get('/blogs', { params: search ? { search } : undefined });
  return response.data.data;
};

export const getBlog = async (id: number): Promise<BlogResponse> => {
  const response = await api.get(`/blogs/${id}`);
  return response.data.data;
};

export const createBlog = async (data: BlogCreateRequest): Promise<BlogResponse> => {
  const response = await api.post('/blogs', data);
  return response.data.data;
};

export const deleteBlog = async (id: number): Promise<void> => {
  await api.delete(`/blogs/${id}`);
};

export const blogsService = {
  getBlogs,
  getBlog,
  createBlog,
  deleteBlog,
};
