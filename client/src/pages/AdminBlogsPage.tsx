import React, { useEffect, useState } from 'react';
import { FilePlus2, Trash2, BookOpen } from 'lucide-react';
import { blogsService } from '@/services/blogs';
import type { BlogResponse } from '@/types';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';

export default function AdminBlogsPage() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [blogs, setBlogs] = useState<BlogResponse[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    try {
      setIsLoading(true);
      const data = await blogsService.getBlogs();
      setBlogs(data || []);
    } catch {
      toast('error', 'Failed to load published blogs.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3 || content.trim().length < 10) {
      toast('error', 'Please enter a valid title and content (at least 10 characters).');
      return;
    }
    try {
      setIsSubmitting(true);
      const created = await blogsService.createBlog({
        title: title.trim(),
        content: content.trim(),
        status: 'PUBLISHED',
      });
      setBlogs((prev) => [created, ...prev]);
      setTitle('');
      setContent('');
      toast('success', 'Blog published to Career Resources.');
    } catch {
      toast('error', 'Failed to publish blog.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (blogId: number) => {
    try {
      await blogsService.deleteBlog(blogId);
      setBlogs((prev) => prev.filter((b) => b.blog_id !== blogId));
      toast('info', 'Blog deleted.');
    } catch {
      toast('error', 'Failed to delete blog.');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container-main max-w-5xl space-y-8">
        {/* Header */}
        <div className="bg-white border border-zinc-200 rounded-xl p-8 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <FilePlus2 className="w-4 h-4 text-black" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              Admin Publishing
            </span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-black">
            Upload Blogs & Career Resources
          </h1>
          <p className="text-sm text-zinc-600 mt-2">
            Publish career guides, interview prep resources, and announcements visible to students and visitors.
          </p>
        </div>

        {/* Upload Form */}
        <form onSubmit={handlePublish} className="bg-white border border-zinc-200 rounded-xl p-8 shadow-sm space-y-5">
          <h2 className="text-lg font-bold text-black">New Article</h2>
          <Input
            label="Article Title"
            placeholder="e.g., Cracking System Design Interviews for Campus Hires"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Textarea
            label="Article Content"
            placeholder="Write the full career resource or blog post here..."
            rows={8}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <div className="flex justify-end">
            <Button type="submit" loading={isSubmitting}>
              Publish Article
            </Button>
          </div>
        </form>

        {/* Published Articles */}
        <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-black flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Published Articles
            </h2>
            <Badge variant="outline">{blogs.length} Total</Badge>
          </div>
          {isLoading ? (
            <div className="p-8 text-center text-sm font-mono text-zinc-500">Loading...</div>
          ) : blogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-500">No articles published yet.</div>
          ) : (
            <div className="divide-y divide-zinc-200">
              {blogs.map((blog) => (
                <div key={blog.blog_id} className="p-6 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-black">{blog.title}</h3>
                    <p className="text-xs font-mono text-zinc-500">
                      Published {new Date(blog.created_at).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-zinc-600 line-clamp-2">{blog.content}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(blog.blog_id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
