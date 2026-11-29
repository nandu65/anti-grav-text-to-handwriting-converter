import React, { useState, useEffect } from 'react';
import { MessageSquare, ThumbsUp, Send } from 'lucide-react';

export const CommentsSection: React.FC = () => {
  const [comments, setComments] = useState<any[]>([
    {
      id: 1,
      author: 'David R.',
      text: 'The subtle realism setting with Kalam font is indistinguishable from my own handwritten notes! Exported 10 pages in seconds.',
      time: '2 hours ago',
      likes: 12
    },
    {
      id: 2,
      author: 'Sophia Chen',
      text: 'The scanner effect adds authentic grain and edge shadow, saved me so much time printing and rescanning my assignments.',
      time: '1 day ago',
      likes: 28
    }
  ]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    // Attempt fetch from backend if available
    fetch('/api/comments?toolId=text-to-handwriting-converter')
      .then(res => res.json())
      .then(data => {
        if (data.data && data.data.length > 0) {
          setComments(data.data);
        }
      })
      .catch(() => {});
  }, []);

  const handlePost = () => {
    if (!newComment.trim()) return;
    const commentObj = {
      id: Date.now(),
      author: 'Guest User',
      text: newComment,
      time: 'Just now',
      likes: 0
    };
    setComments([commentObj, ...comments]);
    setNewComment('');

    fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        toolId: 'text-to-handwriting-converter',
        author: 'Guest User',
        content: newComment
      })
    }).catch(() => {});
  };

  return (
    <div className="w-full bg-white border border-[#e1e1ef] rounded-2xl p-6 shadow-sm mt-12 mb-16">
      <div className="flex items-center space-x-2 pb-4 border-b border-[#f0f0f8] mb-5">
        <MessageSquare className="w-5 h-5 text-[#474bff]" />
        <h2 className="text-xl font-bold text-[#26274b]">Comments & Discussion</h2>
      </div>

      {/* Input box */}
      <div className="mb-6">
        <textarea
          rows={3}
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Say thanks, suggest a feature or report a problem..."
          className="w-full p-3.5 text-sm text-[#26274b] border border-[#e1e1ef] rounded-xl focus:outline-none focus:border-[#474bff] resize-none"
        />
        <div className="flex justify-end mt-2">
          <button
            type="button"
            onClick={handlePost}
            className="flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#474bff] hover:bg-[#383bd9] rounded-lg transition-colors shadow-sm"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Post Comment</span>
          </button>
        </div>
      </div>

      {/* Comments List */}
      <div id="comments-list" className="space-y-4">
        {comments.map((c) => (
          <div key={c.id} className="p-4 rounded-xl bg-[#f8f9fc] border border-[#eef0f8]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-sm text-[#26274b]">{c.author}</span>
              <span className="text-xs text-gray-400">{c.time || 'Recently'}</span>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed mb-2">
              {c.text || c.content}
            </p>
            <div className="flex items-center space-x-1 text-xs text-gray-400">
              <button
                type="button"
                onClick={(e) => {
                  const span = e.currentTarget.querySelector('span');
                  if (span) span.innerText = String(Number(span.innerText) + 1);
                }}
                className="flex items-center space-x-1 hover:text-[#474bff]"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{c.likes || 0}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
