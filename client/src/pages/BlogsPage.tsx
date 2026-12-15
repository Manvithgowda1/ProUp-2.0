import React, { useState, useEffect } from 'react';
import { BookOpen, Search, Calendar, User, ArrowRight, X } from 'lucide-react';
import { blogsService } from '@/services/blogs';
import type { BlogResponse } from '@/types';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<BlogResponse[]>([]);
  const [search, setSearch] = useState('');
  const [selectedBlog, setSelectedBlog] = useState<BlogResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { isStudent } = useAuth();

  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async (query?: string) => {
    try {
      setIsLoading(true);
      const data = await blogsService.getBlogs(query);
      setBlogs(data || []);
    } catch {
      toast('error', 'Failed to load articles.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadBlogs(search.trim() || undefined);
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container-main max-w-5xl space-y-8">
        {/* Header */}
        <div className="bg-white border border-zinc-200 rounded-xl p-8 sm:p-10 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-black" />
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              {isStudent ? 'Career Resources' : 'Editorial & Insights'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-black">
            {isStudent ? 'Career Resources & Guides' : 'Proup Blogs'}
          </h1>
          <p className="text-sm text-zinc-600 mt-2 max-w-2xl">
            Curated preparation guides, technical interview breakdowns, and career insights published by the Proup team.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex gap-3 max-w-lg">
            <Input
              placeholder="Search articles by title or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              icon={Search}
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-black text-white text-sm font-medium hover:bg-zinc-800 transition-colors shrink-0"
            >
              Search
            </button>
          </form>
        </div>

        {/* Articles Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white border border-zinc-200 rounded-xl p-6 animate-pulse space-y-3">
                <div className="h-4 w-24 bg-zinc-200 rounded" />
                <div className="h-6 w-3/4 bg-zinc-200 rounded" />
                <div className="h-16 w-full bg-zinc-100 rounded" />
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="bg-white border border-zinc-200 rounded-xl p-12 text-center">
            <BookOpen className="w-8 h-8 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-black">No articles published yet</h3>
            <p className="text-sm text-zinc-500 mt-1">
              Check back soon for new career guides and technical articles.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {blogs.map((blog) => (
              <article
                key={blog.blog_id}
                onClick={() => setSelectedBlog(blog)}
                className="cursor-pointer bg-white border border-zinc-200 rounded-xl p-6 shadow-sm hover:border-black transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge variant="outline">{blog.status}</Badge>
                    <span className="flex items-center gap-1 text-xs font-mono text-zinc-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(blog.created_at)}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-black leading-snug mb-2">
                    {blog.title}
                  </h2>
                  <p className="text-sm text-zinc-600 line-clamp-3 whitespace-pre-line">
                    {blog.content}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 text-zinc-500 font-mono">
                    <User className="w-3.5 h-3.5" />
                    {blog.author_email || 'Proup Editorial'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-black">
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Article Reader Modal */}
      {selectedBlog && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-zinc-200 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4 mb-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-zinc-500 mb-2">
                  <span>{formatDate(selectedBlog.created_at)}</span>
                  <span>•</span>
                  <span>{selectedBlog.author_email || 'Proup Editorial'}</span>
                </div>
                <h2 className="text-2xl font-bold text-black">{selectedBlog.title}</h2>
              </div>
              <button
                onClick={() => setSelectedBlog(null)}
                className="p-1.5 rounded-md border border-zinc-200 text-zinc-500 hover:text-black hover:border-black"
                aria-label="Close article"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-sm text-zinc-800 leading-relaxed whitespace-pre-line">
              {selectedBlog.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
