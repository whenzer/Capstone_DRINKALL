import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiMessageCircle, FiShare2, FiPlus, FiImage, FiX, FiThumbsDown, FiUpload, FiCopy, FiCheck } from 'react-icons/fi';
import { BiLike, BiDislike } from 'react-icons/bi';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import '../styles/blog.css';

interface BlogPost {
  id: string;
  title: string;
  description: string;
  image: string;
  author: string;
  authorAvatar: string;
  timestamp: string;
  likes: number;
  dislikes: number;
  comments: Comment[];
  userReaction?: 'like' | 'dislike' | null;
}

interface Comment {
  id: string;
  author: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
}

const BlogPage: React.FC = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<string>('');
  const [currentUserAvatar, setCurrentUserAvatar] = useState<string>('');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [sharePostId, setSharePostId] = useState<string>('');
  const [copySuccess, setCopySuccess] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [newPost, setNewPost] = useState({
    title: '',
    description: '',
    image: ''
  });
  const [showCommentInput, setShowCommentInput] = useState<{ [key: string]: boolean }>({});
  const [newComment, setNewComment] = useState<{ [key: string]: string }>({});
  const [draggedFiles, setDraggedFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  // Function to generate initials avatar
  const generateInitialsAvatar = (name: string): string => {
    if (!name || name === 'Guest User') return '';
    
    const initials = name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
    
    // Create a simple SVG avatar with initials
    const svg = `
      <svg width="50" height="50" xmlns="http://www.w3.org/2000/svg">
        <circle cx="25" cy="25" r="25" fill="#D4AF37"/>
        <text x="25" y="32" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="18" font-weight="bold">${initials}</text>
      </svg>
    `;
    
    return `data:image/svg+xml;base64,${btoa(svg)}`;
  };

  // Mock data for demonstration
  const mockPosts: BlogPost[] = [
    {
      id: '1',
      title: 'The Art of Craft Cocktails: A Journey Through Premium Spirits',
      description: 'Discover the intricate world of craft cocktails and learn how premium spirits can elevate your drinking experience. From the perfect Old Fashioned to innovative modern mixology, explore the techniques that make each sip memorable.',
      image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&h=600&fit=crop',
      author: 'Sarah Mitchell',
      authorAvatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=50&h=50&fit=crop&crop=face',
      timestamp: '2 hours ago',
      likes: 24,
      dislikes: 2,
      comments: [
        {
          id: 'c1',
          author: 'John Doe',
          authorAvatar: currentUserAvatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
          content: 'Great article! I tried the Old Fashioned recipe and it was amazing.',
          timestamp: '1 hour ago'
        }
      ],
      userReaction: null
    },
    {
      id: '2',
      title: 'Wine Pairing Secrets: Elevating Your Dining Experience',
      description: 'Master the art of wine pairing with our comprehensive guide. Learn which wines complement different cuisines and discover how to create the perfect harmony between food and wine for any occasion.',
      image: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?w=800&h=600&fit=crop',
      author: 'Michael Chen',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50&h=50&fit=crop&crop=face',
      timestamp: '5 hours ago',
      likes: 18,
      dislikes: 1,
      comments: [],
      userReaction: null
    },
    {
      id: '3',
      title: 'Whiskey Tasting 101: Understanding the Nuances of Fine Spirits',
      description: 'Embark on a sensory journey through the world of whiskey. Learn to identify different flavor profiles, understand the impact of aging, and develop your palate to appreciate the subtle complexities of premium whiskeys.',
      image: 'https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=800&h=600&fit=crop',
      author: 'Emma Rodriguez',
      authorAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=50&h=50&fit=crop&crop=face',
      timestamp: '1 day ago',
      likes: 32,
      dislikes: 3,
      comments: [
        {
          id: 'c2',
          author: 'David Wilson',
          authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=50&h=50&fit=crop&crop=face',
          content: 'This really helped me understand the difference between bourbon and scotch!',
          timestamp: '12 hours ago'
        },
        {
          id: 'c3',
          author: 'Lisa Thompson',
          authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=50&h=50&fit=crop&crop=face',
          content: 'The tasting notes section was particularly helpful. Thank you!',
          timestamp: '8 hours ago'
        }
      ],
      userReaction: null
    }
  ];

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('accessToken');
    setIsLoggedIn(!!token);
    
    // Get current user name from userData or token
    let userName = 'Guest User';
    try {
      const userDataRaw = localStorage.getItem('userData');
      if (userDataRaw) {
        const userData = JSON.parse(userDataRaw);
        userName = userData.firstname || userData.firstName || userData.name || 'Guest User';
      } else if (token) {
        const [, payload] = token.split('.');
        if (payload) {
          const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
          userName = json.firstname || json.firstName || json.name || 'Guest User';
        }
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
    }
    setCurrentUser(userName);
    
    // Generate avatar for current user
    const avatar = generateInitialsAvatar(userName);
    setCurrentUserAvatar(avatar);
    
    // Initialize posts
    setPosts(mockPosts);
  }, []);

  const handleReaction = (postId: string, reaction: 'like' | 'dislike') => {
    if (!isLoggedIn) return;

    setPosts(prevPosts => 
      prevPosts.map(post => {
        if (post.id === postId) {
          const currentReaction = post.userReaction;
          let newLikes = post.likes;
          let newDislikes = post.dislikes;
          let newReaction: 'like' | 'dislike' | null = reaction;

          // Remove previous reaction
          if (currentReaction === 'like') newLikes--;
          if (currentReaction === 'dislike') newDislikes--;

          // Add new reaction or remove if same
          if (currentReaction === reaction) {
            newReaction = null;
          } else {
            if (reaction === 'like') newLikes++;
            if (reaction === 'dislike') newDislikes++;
          }

          const updatedPost = {
            ...post,
            likes: newLikes,
            dislikes: newDislikes,
            userReaction: newReaction
          };

          // Update selectedPost if it matches the current post
          if (selectedPost && selectedPost.id === postId) {
            setSelectedPost(updatedPost);
          }

          return updatedPost;
        }
        return post;
      })
    );
  };

  const handleComment = (postId: string) => {
    if (!isLoggedIn || !newComment[postId]?.trim()) return;

    const comment: Comment = {
      id: `c${Date.now()}`,
      author: currentUser,
      authorAvatar: currentUserAvatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
      content: newComment[postId].trim(),
      timestamp: 'Just now'
    };

    setPosts(prevPosts => {
      const updatedPosts = prevPosts.map(post =>
        post.id === postId
          ? { ...post, comments: [...post.comments, comment] }
          : post
      );
      
      // Update selectedPost if it matches the current post
      if (selectedPost && selectedPost.id === postId) {
        setSelectedPost(prev => prev ? { ...prev, comments: [...prev.comments, comment] } : null);
      }
      
      return updatedPosts;
    });

    setNewComment(prev => ({ ...prev, [postId]: '' }));
  };

  const handleCreatePost = () => {
    if (!isLoggedIn || !newPost.title.trim() || !newPost.description.trim()) return;

    const post: BlogPost = {
      id: `p${Date.now()}`,
      title: newPost.title.trim(),
      description: newPost.description.trim(),
      image: newPost.image || (draggedFiles.length > 0 ? URL.createObjectURL(draggedFiles[0]) : 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800&h=600&fit=crop'),
      author: currentUser,
      authorAvatar: currentUserAvatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face',
      timestamp: 'Just now',
      likes: 0,
      dislikes: 0,
      comments: [],
      userReaction: null
    };

    setPosts(prevPosts => [post, ...prevPosts]);
    setNewPost({ title: '', description: '', image: '' });
    setDraggedFiles([]);
    setShowCreatePost(false);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files).filter(file => 
      file.type.startsWith('image/')
    );
    
    if (files.length > 0) {
      setDraggedFiles(files);
      setNewPost(prev => ({ ...prev, image: URL.createObjectURL(files[0]) }));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        setDraggedFiles([file]);
        setNewPost(prev => ({ ...prev, image: URL.createObjectURL(file) }));
      }
    }
  };

  const removeImage = () => {
    setDraggedFiles([]);
    setNewPost(prev => ({ ...prev, image: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openPostModal = (post: BlogPost) => {
    setSelectedPost(post);
  };

  const closePostModal = () => {
    setSelectedPost(null);
  };

  const handleShare = (postId: string) => {
    setSharePostId(postId);
    setShowShareModal(true);
    setCopySuccess(false);
  };

  const closeShareModal = () => {
    setShowShareModal(false);
    setSharePostId('');
    setCopySuccess(false);
  };

  const copyToClipboard = async () => {
    try {
      const postUrl = `${window.location.origin}/blogs#post-${sharePostId}`;
      await navigator.clipboard.writeText(postUrl);
      setCopySuccess(true);
      setShowToast(true);
      
      // Hide toast after 3 seconds
      setTimeout(() => {
        setShowToast(false);
      }, 3000);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <div className="blog-page">
      <GlobalHeader />
      
      <div className="blog-content">
        <div className="blog-container">
          <header className="blog-header">
            <h1 className="blog-title">DrinkAll Community</h1>
            <p className="blog-subtitle">Share your passion for premium beverages and discover new favorites</p>
            
            {isLoggedIn && (
              <motion.button
                className="create-post-btn"
                onClick={() => setShowCreatePost(true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <FiPlus /> Create Post
              </motion.button>
            )}
          </header>

          {/* Create Post Modal */}
          <AnimatePresence>
            {showCreatePost && (
              <motion.div
                className="modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => e.target === e.currentTarget && setShowCreatePost(false)}
              >
                <motion.div
                  className="create-post-modal"
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                >
                  <div className="modal-header">
                    <h3>Create New Post</h3>
                    <button onClick={() => setShowCreatePost(false)}>
                      <FiX />
                    </button>
                  </div>
                  
                  <div className="modal-body">
                    <div className="form-group">
                      <label>Title</label>
                      <input
                        type="text"
                        placeholder="What's your post about?"
                        value={newPost.title}
                        onChange={(e) => setNewPost(prev => ({ ...prev, title: e.target.value }))}
                      />
                    </div>

                    
                    {/* Drag and Drop Image Upload */}
                    <div className="form-group">
                      <label>Image</label>
                      <div 
                        ref={dropZoneRef}
                        className={`drag-drop-zone ${isDragOver ? 'drag-over' : ''} ${draggedFiles.length > 0 || newPost.image ? 'has-image' : ''}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {draggedFiles.length > 0 || newPost.image ? (
                          <div className="image-preview">
                            <img 
                              src={newPost.image} 
                              alt="Preview" 
                              className="preview-image"
                            />
                            <button 
                              type="button"
                              className="remove-image-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage();
                              }}
                            >
                              <FiX />
                            </button>
                          </div>
                        ) : (
                          <div className="drop-zone-content">
                            <FiUpload size={32} />
                            <p>Drag & drop an image here, or click to select</p>
                            <span>Supports: JPG, PNG, GIF</span>
                          </div>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Description</label>
                      <textarea
                        placeholder="Share your thoughts, experiences, or tips..."
                        value={newPost.description}
                        onChange={(e) => setNewPost(prev => ({ ...prev, description: e.target.value }))}
                        rows={4}
                      />
                    </div>
                  </div>
                  
                  <div className="modal-footer">
                    <button className="btn-secondary" onClick={() => setShowCreatePost(false)}>
                      Cancel
                    </button>
                    <button className="btn-primary" onClick={handleCreatePost}>
                      Post
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Posts Feed */}
          <div className="posts-feed">
            {posts.map((post) => (
              <motion.article
                key={post.id}
                className="post-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                onClick={() => openPostModal(post)}
                style={{ cursor: 'pointer' }}
              >
                <div className="post-header">
                  <div className="author-info">
                    <img src={post.authorAvatar} alt={post.author} className="author-avatar" />
                    <div>
                      <h4 className="author-name">{post.author}</h4>
                      <span className="post-timestamp">{post.timestamp}</span>
                    </div>
                  </div>
                </div>

                <div className="post-content">
                  <h2 className="post-title">{post.title}</h2>
                  {post.image && (
                    <div className="post-image">
                      <img src={post.image} alt={post.title} />
                    </div>
                  )}
                  <p className="post-description">{post.description.length > 150 ? `${post.description.substring(0, 150)}...` : post.description}</p>
                </div>

                <div className="post-actions" onClick={(e) => e.stopPropagation()}>
                  <div className="reaction-buttons">
                    <button
                      className={`reaction-btn ${post.userReaction === 'like' ? 'active' : ''}`}
                      onClick={() => handleReaction(post.id, 'like')}
                      disabled={!isLoggedIn}
                    >
                      <BiLike />
                      <span>{post.likes}</span>
                    </button>
                    
                    <button
                      className={`reaction-btn ${post.userReaction === 'dislike' ? 'active' : ''}`}
                      onClick={() => handleReaction(post.id, 'dislike')}
                      disabled={!isLoggedIn}
                    >
                      <BiDislike />
                      <span>{post.dislikes}</span>
                    </button>
                    
                    <button 
                      className="reaction-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        openPostModal(post);
                      }}
                    >
                      <FiMessageCircle />
                      <span>{post.comments.length}</span>
                    </button>
                    
                    <button 
                      className="reaction-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShare(post.id);
                      }}
                    >
                      <FiShare2 />
                    </button>
                  </div>
                </div>

                {/* Comment Input Section for Non-Modal View */}
                {showCommentInput[post.id] && isLoggedIn && (
                  <div className="comment-form" onClick={(e) => e.stopPropagation()}>
                    <img src={currentUserAvatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face"} alt="You" className="comment-avatar" />
                    <div className="comment-input-container">
                      <input
                        type="text"
                        placeholder="Write a comment..."
                        value={newComment[post.id] || ''}
                        onChange={(e) => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                        onKeyPress={(e) => e.key === 'Enter' && handleComment(post.id)}
                      />
                      <button
                        onClick={() => handleComment(post.id)}
                        disabled={!newComment[post.id]?.trim()}
                      >
                        Post
                      </button>
                    </div>
                  </div>
                )}

                {/* Simplified Comments Section for Feed View */}
                {post.comments.length > 0 && (
                  <div className="comments-preview" onClick={(e) => e.stopPropagation()}>
                    {/* Show only the 2 most recent comments */}
                    {post.comments.slice(-2).map((comment, index) => (
                      <div key={comment.id} className="comment">
                        <img src={comment.authorAvatar} alt={comment.author} className="comment-avatar" />
                        <div className="comment-content">
                          <span className="comment-author">{comment.author}</span>
                          <p className="comment-text">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                    {post.comments.length > 2 && (
                      <p 
                        className="view-more-comments" 
                        onClick={(e) => {
                          e.stopPropagation();
                          openPostModal(post);
                        }}
                        style={{ cursor: 'pointer' }}
                      >
                        View all {post.comments.length} comments
                      </p>
                    )}
                  </div>
                )}
              </motion.article>
            ))}
          </div>
        </div>
      </div>

      {/* Post Detail Modal */}
      <AnimatePresence>
        {selectedPost && (
          <motion.div
            className="modal-overlay post-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => e.target === e.currentTarget && closePostModal()}
          >
            <motion.div
              className="post-detail-modal"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
            >
              <div className="modal-header">
                <h3>Post Details</h3>
                <button onClick={closePostModal}>
                  <FiX />
                </button>
              </div>
              
              <div className="modal-body post-modal-body">
                <div className="post-header">
                  <div className="author-info">
                    <img src={selectedPost.authorAvatar} alt={selectedPost.author} className="author-avatar" />
                    <div>
                      <h4 className="author-name">{selectedPost.author}</h4>
                      <span className="post-timestamp">{selectedPost.timestamp}</span>
                    </div>
                  </div>
                </div>

                <div className="post-content">
                  <h2 className="post-title">{selectedPost.title}</h2>
                  {selectedPost.image && (
                    <div className="post-image modal-image">
                      <img src={selectedPost.image} alt={selectedPost.title} />
                    </div>
                  )}
                  <p className="post-description">{selectedPost.description}</p>
                </div>

                <div className="post-actions">
                  <div className="reaction-buttons">
                    <button
                      className={`reaction-btn ${selectedPost.userReaction === 'like' ? 'active' : ''}`}
                      onClick={() => handleReaction(selectedPost.id, 'like')}
                      disabled={!isLoggedIn}
                    >
                      <BiLike />
                      <span>{selectedPost.likes}</span>
                    </button>
                    
                    <button
                      className={`reaction-btn ${selectedPost.userReaction === 'dislike' ? 'active' : ''}`}
                      onClick={() => handleReaction(selectedPost.id, 'dislike')}
                      disabled={!isLoggedIn}
                    >
                      <BiDislike />
                      <span>{selectedPost.dislikes}</span>
                    </button>
                    
                    <button className="reaction-btn">
                      <FiMessageCircle />
                      <span>{selectedPost.comments.length}</span>
                    </button>
                    
                    <button 
                      className="reaction-btn"
                      onClick={() => handleShare(selectedPost.id)}
                    >
                      <FiShare2 />
                    </button>
                  </div>
                </div>

                {/* Full Comments Section in Modal */}
                <div className="comments-section">
                  <h4>Comments ({selectedPost.comments.length})</h4>
                  {selectedPost.comments.map((comment) => (
                    <div key={comment.id} className="comment">
                      <img src={comment.authorAvatar} alt={comment.author} className="comment-avatar" />
                      <div className="comment-content">
                        <div className="comment-header">
                          <span className="comment-author">{comment.author}</span>
                          <span className="comment-timestamp">{comment.timestamp}</span>
                        </div>
                        <p className="comment-text">{comment.content}</p>
                      </div>
                    </div>
                  ))}

                  {isLoggedIn && (
                    <div className="comment-form">
                      <img src={currentUserAvatar || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=50&h=50&fit=crop&crop=face"} alt="You" className="comment-avatar" />
                      <div className="comment-input-container">
                        <input
                          type="text"
                          placeholder="Write a comment..."
                          value={newComment[selectedPost.id] || ''}
                          onChange={(e) => setNewComment(prev => ({ ...prev, [selectedPost.id]: e.target.value }))}
                          onKeyPress={(e) => e.key === 'Enter' && handleComment(selectedPost.id)}
                        />
                        <button
                          onClick={() => handleComment(selectedPost.id)}
                          disabled={!newComment[selectedPost.id]?.trim()}
                        >
                          Post
                        </button>
                      </div>
                    </div>
                  )}

                  {!isLoggedIn && selectedPost.comments.length === 0 && (
                    <p className="login-prompt">
                      <a href="#" onClick={() => window.location.reload()}>Sign in</a> to join the conversation
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {showShareModal && (
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeShareModal}
          >
            <motion.div
              className="modal share-modal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="modal-header">
                <h3>Share Post</h3>
                <button onClick={closeShareModal}>
                  <FiX />
                </button>
              </div>
              
              <div className="modal-body share-modal-body">
                <p>Share this post with others:</p>
                <div className="share-link-container">
                  <input
                    type="text"
                    value={`${window.location.origin}/blogs#post-${sharePostId}`}
                    readOnly
                    className="share-link-input"
                  />
                  <button
                    className="copy-btn"
                    onClick={copyToClipboard}
                  >
                    {copySuccess ? <FiCheck /> : <FiCopy />}
                    {copySuccess ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            className="toast-notification"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
          >
            <FiCheck />
            Link Copied to clipboard
          </motion.div>
        )}
      </AnimatePresence>

      <GlobalFooter />
    </div>
  );
};

export default BlogPage;