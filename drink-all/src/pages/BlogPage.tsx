import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageCircle, FiShare2, FiPlus, FiX, FiUpload, FiCopy, FiCheck, FiStar, FiUser, FiSearch, FiFilter, FiFileText, FiEdit, FiTrash2 } from 'react-icons/fi';
import { BiLike, BiDislike } from 'react-icons/bi';
import { MdOutlineRestaurantMenu } from 'react-icons/md';
import GlobalHeader from '../components/GlobalHeader';
import GlobalFooter from '../components/GlobalFooter';
import ProductModal from '../components/ProductModal';
import BlogRichTextEditor from '../components/BlogRichTextEditor';
import { useNavigate } from 'react-router-dom';
import '../styles/blog.css';
import { useProducts } from '../utils/productContext';
import SafeContent from '../components/SafeContent';
import fetchWithRefresh, { API_BASE_URL } from '../utils/apiService';

interface BlogPost {
  id: string;
  title: string;
  description: string;
  image: string;
  author: string;
  authorId?: string;
  authorAvatar: string;
  timestamp: string;
  likes: number;
  dislikes: number;
  comments: Comment[];
  postType?: 'Review' | 'Recipe' | 'Other';
  images?: string[];
  product?: any;
  ingredients?: Array<{ name: string; measure: number; unit: string }>;
  userReaction?: 'like' | 'dislike' | null;
}

interface Comment {
  id: string;
  author: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
  userId?: string;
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
    image: '',
    postType: 'Review',
    product: '',
    otherProductName: '',
    ingredients: [] as Array<{ name: string; measure: number; unit: string }> ,
    contentHtml: '' as string,
    images: [] as string[]
  });
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editPost, setEditPost] = useState({
    title: '',
    description: '',
    image: '',
    postType: 'Review',
    product: '',
    otherProductName: '',
    ingredients: [] as Array<{ name: string; measure: number; unit: string }> ,
    contentHtml: '' as string,
    images: [] as string[]
  });
  const { products: allProducts, productMap } = useProducts() || { products: [], productMap: {} };
  const [activeProduct, setActiveProduct] = useState<any | null>(null);
  const [showCommentInput] = useState<{ [key: string]: boolean }>({});
  const [newComment, setNewComment] = useState<{ [key: string]: string }>({});
  const [isDragOver, setIsDragOver] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const [isLongPressing, setIsLongPressing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState<string>('');
  const [isPostButtonDisabled, setIsPostButtonDisabled] = useState(false);
  const [contentValidation, setContentValidation] = useState({ isValid: true, message: '' });
  const [commentDropdownOpen, setCommentDropdownOpen] = useState<{ [key: string]: boolean }>({});
  
  // Handle image uploads for the RTE
  const handleRTEImageUpload = async (file: File): Promise<string> => {
    try {
      // Convert file to base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // Upload to Cloudinary
      const token = localStorage.getItem('accessToken');
      if (!token) {
        throw new Error('Not authenticated');
      }

      const response = await fetchWithRefresh(`${API_BASE_URL}/api/blog/upload-images`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ base64Images: [base64Data] })
      });

      const result = await response.json();
      if (result && result.success && Array.isArray(result.urls) && result.urls[0]) {
        return result.urls[0];
      } else {
        throw new Error(result?.message || 'Upload failed');
      }
    } catch (error) {
      console.error('RTE image upload failed:', error);
      throw error;
    }
  };
  
  // Helper to robustly derive the current user id
  const getUserId = (): string | null => {
    try {
      const udRaw = localStorage.getItem('userData');
      if (udRaw) {
        const ud = JSON.parse(udRaw);
        if (ud && (ud._id || ud.id)) return String(ud._id || ud.id);
      }
      const token = localStorage.getItem('accessToken');
      if (token) {
        const [, payload] = token.split('.');
        if (payload) {
          const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
          if (json && (json._id || json.id)) return String(json._id || json.id);
        }
      }
    } catch {}
    return currentUserId;
  };

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'liked' | 'Review' | 'Recipe' | 'Other'>('recent');
  const [filteredPosts, setFilteredPosts] = useState<BlogPost[]>([]);
  const [commentSort, setCommentSort] = useState<Record<string, 'newest' | 'all'>>({});

  // Scroll lock using body/html style to fully prevent background scroll
  useEffect(() => {
    const body = document.body;
    const html = document.documentElement;
    if (selectedPost || showCreatePost || showShareModal || editingPost) {
      body.classList.add('modal-open');
      html.classList.add('modal-open');
      body.style.overflow = 'hidden';
      html.style.overflow = 'hidden';
      // iOS/Safari containment
      (body.style as any).touchAction = 'none';
      (html.style as any).touchAction = 'none';
    } else {
      body.classList.remove('modal-open');
      html.classList.remove('modal-open');
      body.style.overflow = '';
      html.style.overflow = '';
      (body.style as any).touchAction = '';
      (html.style as any).touchAction = '';
    }
    return () => {
      body.classList.remove('modal-open');
      html.classList.remove('modal-open');
      body.style.overflow = '';
      html.style.overflow = '';
      (body.style as any).touchAction = '';
      (html.style as any).touchAction = '';
    };
  }, [selectedPost, showCreatePost, showShareModal, editingPost]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.comment-actions')) {
        setCommentDropdownOpen({});
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Content validation helper
  const validateContent = (content: string): { isValid: boolean; message: string } => {
    if (!content || content.trim() === '' || content === '<p></p>' || content === '<p><br></p>') {
      return { isValid: false, message: 'Content cannot be empty' };
    }
    
    // Strip HTML tags to check actual text content
    const textContent = content.replace(/<[^>]*>/g, '').trim();
    if (textContent.length < 10) {
      return { isValid: false, message: 'Content must be at least 10 characters long' };
    }
    
    return { isValid: true, message: '' };
  };

  // New: Validate ingredients for recipe posts
  const areIngredientsValid = (ingredients?: Array<{ name: string; measure: number; unit: string }>): boolean => {
    if (!Array.isArray(ingredients) || ingredients.length === 0) return false;
    return ingredients.every((ing) => {
      const hasName = !!ing?.name && ing.name.trim().length > 0;
      const hasMeasure = typeof ing?.measure === 'number' && ing.measure > 0;
      const hasUnit = !!ing?.unit && ing.unit.trim().length > 0;
      return hasName && hasMeasure && hasUnit;
    });
  };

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
        // capture id and role for permissions
        const uid = userData._id || userData.id || null;
        setCurrentUserId(uid);
        setCurrentUserRole(userData.role || null);
      } else if (token) {
        const [, payload] = token.split('.');
        if (payload) {
          const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
          userName = json.firstname || json.firstName || json.name || 'Guest User';
          setCurrentUserId((json && (json.id || json._id)) || null);
          setCurrentUserRole((json && (json.role)) || null);
        }
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
    }
    setCurrentUser(userName);
    
    // Generate avatar for current user
    const avatar = generateInitialsAvatar(userName);
    setCurrentUserAvatar(avatar);
    
    // Initialize posts by fetching from backend
    const loadPosts = async () => {
      try {
        const response = await fetchWithRefresh('/api/blog', { method: 'GET' });
        const json = await response.json();
        if (json && json.success && Array.isArray(json.data)) {
          const mapped = json.data.map((b: any) => ({
          id: b._id,
          title: b.title,
          description: b.content || '',
          image: (b.images && b.images[0]) || (b.product && b.product.image) || '',
          author: b.author ? ((b.author.firstname ? `${b.author.firstname} ${b.author.lastname || ''}` : b.author.name) || 'Unknown') : 'Unknown',
          authorId: b.author && (b.author._id || b.author.id) ? String(b.author._id || b.author.id) : undefined,
          authorAvatar: generateInitialsAvatar(b.author ? ((b.author.firstname ? `${b.author.firstname} ${b.author.lastname || ''}` : b.author.name) || 'Unknown') : 'Unknown'),
          timestamp: b.createdAt ? new Date(b.createdAt).toLocaleString() : '',
          likes: Array.isArray(b.likes) ? b.likes.length : 0,
          dislikes: Array.isArray(b.dislikes) ? b.dislikes.length : 0,
          comments: Array.isArray(b.comments) ? b.comments.map((c: any, i: number) => ({ 
            id: c._id || `c${i}`, 
            author: (c.user && (c.user.firstname ? `${c.user.firstname} ${c.user.lastname || ''}`.trim() : c.user.name)) || 'User', 
            authorAvatar: generateInitialsAvatar((c.user && (c.user.firstname ? `${c.user.firstname} ${c.user.lastname || ''}`.trim() : c.user.name)) || 'User'), 
            content: c.comment || '', 
            timestamp: c.createdAt ? new Date(c.createdAt).toLocaleString() : '',
            userId: c.user && (c.user._id || c.user.id) ? String(c.user._id || c.user.id) : undefined
          })) : [],
          postType: b.postType,
          images: b.images || [],
          product: b.product,
          ingredients: b.ingredients || [],
          userReaction: (() => {
            const uid = getUserId();
            const liked = Array.isArray(b.likes) && b.likes.some((u: any) => String((u && (u._id || u))) === String(uid));
            const disliked = Array.isArray(b.dislikes) && b.dislikes.some((u: any) => String((u && (u._id || u))) === String(uid));
            return liked ? 'like' : disliked ? 'dislike' : null;
          })()
        } as BlogPost));
          setPosts(mapped);
          setFilteredPosts(mapped); // Initialize filtered posts
        }
      } catch (err) {
        console.error('Failed to load posts', err);
      }
    };

    loadPosts();
  }, []);

  // Filter and sort posts based on search term and sort option
  useEffect(() => {
    let filtered = posts;

    // Apply search filter
    if (searchTerm.trim()) {
      filtered = posts.filter(post => 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.author.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply sorting/filtering
    switch (sortBy) {
      case 'recent':
        filtered = [...filtered].sort((a, b) => 
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        break;
      case 'liked':
        filtered = [...filtered].sort((a, b) => b.likes - a.likes);
        break;
      case 'Review':
      case 'Recipe':
      case 'Other':
        filtered = filtered.filter(post => post.postType === sortBy);
        break;
    }

    setFilteredPosts(filtered);
  }, [posts, searchTerm, sortBy]);

  // Listen for product-open events dispatched by SafeContent inline links
  useEffect(() => {
    const handler = (e: any) => {
      try {
        const pid = e?.detail?.productId;
        if (pid) openProductFromPost(pid);
      } catch (err) {
        // ignore
      }
    };
    window.addEventListener('openProductModal', handler as EventListener);
    return () => window.removeEventListener('openProductModal', handler as EventListener);
  }, [productMap]);

  const canDeletePost = (post: BlogPost) => {
    if (!isLoggedIn) return false;
    if (currentUserRole === 'admin') return true;
    if (currentUserId && post.authorId) return currentUserId === post.authorId;
    return false;
  };

  const canEditPost = (post: BlogPost) => {
    if (!isLoggedIn) return false;
    if (currentUserId && post.authorId) return currentUserId === post.authorId;
    return false;
  };

  const deleteComment = async (blogId: string, commentId: string) => {
    if (!confirm('Delete this comment? This action cannot be undone.')) return;
    
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/blog/${encodeURIComponent(blogId)}/comment/${encodeURIComponent(commentId)}`, { 
        method: 'DELETE' 
      });
      const json = await res.json();
      if (json && json.success) {
        // Update local state to remove the deleted comment
        setPosts(prevPosts => prevPosts.map(post => 
          post.id === blogId 
            ? { ...post, comments: post.comments.filter(c => c.id !== commentId) }
            : post
        ));
        if (selectedPost && selectedPost.id === blogId) {
          setSelectedPost(prev => prev ? { ...prev, comments: prev.comments.filter(c => c.id !== commentId) } : null);
        }
      } else {
        console.error('Delete comment failed', json);
        alert('Failed to delete comment');
      }
    } catch (err) {
      console.error('Error deleting comment', err);
      alert('Failed to delete comment');
    }
  };

  const deletePost = async (postId: string) => {
    if (!confirm('Delete this post? This action cannot be undone.')) return;
    
    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/blog/${encodeURIComponent(postId)}`, { 
        method: 'DELETE' 
      });
      const json = await res.json();
      if (json && json.success) {
        // Update local state to remove the deleted post
        setPosts(prevPosts => prevPosts.filter(post => post.id !== postId));
        // Close modal if the deleted post was selected
        if (selectedPost && selectedPost.id === postId) {
          setSelectedPost(null);
        }
        alert('Post deleted successfully');
      } else {
        console.error('Delete post failed', json);
        alert('Failed to delete post');
      }
    } catch (err) {
      console.error('Error deleting post', err);
      alert('Failed to delete post');
    }
  };

  const handleEditPost = (post: BlogPost) => {
    setEditingPost(post);
    setEditPost({
      title: post.title,
      description: post.description,
      image: post.image,
      postType: post.postType || 'Other',
      product: post.product ? (typeof post.product === 'string' ? post.product : post.product._id || post.product.id) : '',
      otherProductName: '',
      ingredients: post.ingredients || [],
      contentHtml: post.description,
      images: post.images || []
    });
    setContentValidation({ isValid: true, message: '' });
    // Close the post modal when opening edit modal
    setSelectedPost(null);
  };

  const handleReaction = async (postId: string, reaction: 'like' | 'dislike') => {
    if (!isLoggedIn) return;

    // Get current reaction state
    const currentPost = posts.find(p => p.id === postId);
    if (!currentPost) return;

    const currentReaction = currentPost.userReaction;
    
    // optimistic update
    const prevPosts = posts;
    const prevSelected = selectedPost;

    setPosts(prevPosts => 
      prevPosts.map(post => {
        if (post.id === postId) {
          let newLikes = post.likes;
          let newDislikes = post.dislikes;
          let newReaction: 'like' | 'dislike' | null = null;

          // Remove current reaction counts
          if (currentReaction === 'like') newLikes--;
          if (currentReaction === 'dislike') newDislikes--;

          // Apply new reaction if different from current
          if (currentReaction !== reaction) {
            newReaction = reaction;
            if (reaction === 'like') newLikes++;
            if (reaction === 'dislike') newDislikes++;
          }

          const updatedPost = {
            ...post,
            likes: newLikes,
            dislikes: newDislikes,
            userReaction: newReaction
          };

          if (selectedPost && selectedPost.id === postId) setSelectedPost(updatedPost);
          return updatedPost;
        }
        return post;
      })
    );

    try {
      let endpoint = '';
      
      if (reaction === 'like') {
        if (currentReaction === 'like') {
          // Currently liked, so unlike
          endpoint = `/protected/blog/${encodeURIComponent(postId)}/unlike`;
        } else {
          // Not currently liked, so like
          endpoint = `/protected/blog/${encodeURIComponent(postId)}/like`;
        }
      } else if (reaction === 'dislike') {
        if (currentReaction === 'dislike') {
          // Currently disliked, so undislike
          endpoint = `/protected/blog/${encodeURIComponent(postId)}/undislike`;
        } else {
          // Not currently disliked, so dislike
          endpoint = `/protected/blog/${encodeURIComponent(postId)}/dislike`;
        }
      }

      const res = await fetchWithRefresh(`${API_BASE_URL}${endpoint}`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' } 
      });
      
      const json = await res.json();
      if (json && json.success && json.blog) {
        // reconcile with server response
        const updated = json.blog;
        setPosts(prev => prev.map(p => p.id === (updated._id || updated.id) ? ({
          id: updated._id || updated.id,
          title: updated.title || p.title,
          description: updated.content || p.description,
          image: (updated.images && updated.images[0]) || p.image,
          author: p.author,
          authorAvatar: p.authorAvatar,
          timestamp: p.timestamp,
          likes: Array.isArray(updated.likes) ? updated.likes.length : p.likes,
          dislikes: Array.isArray(updated.dislikes) ? updated.dislikes.length : p.dislikes,
          comments: p.comments,
          postType: updated.postType || p.postType,
          images: updated.images || p.images,
          product: updated.product || p.product,
          ingredients: updated.ingredients || p.ingredients,
          userReaction: (() => {
            const userId = getUserId();
            const liked = Array.isArray(updated.likes) && updated.likes.some((u: any) => String((u && (u._id || u))) === String(userId));
            const disliked = Array.isArray(updated.dislikes) && updated.dislikes.some((u: any) => String((u && (u._id || u))) === String(userId));
            return liked ? 'like' : disliked ? 'dislike' : null;
          })()
        } as BlogPost) : p));
        
        // Update selectedPost if it matches
        if (selectedPost && selectedPost.id === (updated._id || updated.id)) {
          const userId = getUserId();
          const liked = Array.isArray(updated.likes) && updated.likes.some((u: any) => String((u && (u._id || u))) === String(userId));
          const disliked = Array.isArray(updated.dislikes) && updated.dislikes.some((u: any) => String((u && (u._id || u))) === String(userId));
          
          setSelectedPost({
            ...selectedPost,
            likes: Array.isArray(updated.likes) ? updated.likes.length : selectedPost.likes,
            dislikes: Array.isArray(updated.dislikes) ? updated.dislikes.length : selectedPost.dislikes,
            userReaction: liked ? 'like' : disliked ? 'dislike' : null
          });
        }
      } else {
        // server rejected — revert optimistic
        setPosts(prevPosts);
        setSelectedPost(prevSelected);
      }
    } catch (err) {
      console.error('Reaction failed', err);
      setPosts(prevPosts);
      setSelectedPost(prevSelected);
    }
  };

  const handleComment = async (postId: string) => {
    if (!isLoggedIn || !newComment[postId]?.trim()) return;
    const text = newComment[postId].trim();

    // optimistic add
    const tempComment: Comment = { 
      id: `c${Date.now()}`, 
      author: currentUser, 
      authorAvatar: currentUserAvatar || '', 
      content: text, 
      timestamp: 'Just now',
      userId: currentUserId || undefined
    };
    const prevPosts = posts;
    const prevSelected = selectedPost;

    setPosts(prev => prev.map(p => p.id === postId ? { ...p, comments: [...p.comments, tempComment] } : p));
    if (selectedPost && selectedPost.id === postId) setSelectedPost(prev => prev ? { ...prev, comments: [...prev.comments, tempComment] } : null);
    setNewComment(prev => ({ ...prev, [postId]: '' }));

    try {
      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/blog/${encodeURIComponent(postId)}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment: text })
      });
      const json = await res.json();
      if (json && json.success && json.blog) {
        const updated = json.blog;
        // Replace the entire comments array with the server response
        setPosts(prev => prev.map(p => {
          if (p.id !== (updated._id || updated.id)) return p;
          
          const mappedComments = Array.isArray(updated.comments) ? updated.comments.map((c: any, i: number) => ({
            id: c._id || `c${i}`,
            author: (c.user && (c.user.firstname ? `${c.user.firstname} ${c.user.lastname || ''}`.trim() : c.user.name)) || 'User',
            authorAvatar: generateInitialsAvatar((c.user && (c.user.firstname ? `${c.user.firstname} ${c.user.lastname || ''}`.trim() : c.user.name)) || 'User'),
            content: c.comment || '',
            timestamp: c.createdAt ? new Date(c.createdAt).toLocaleString() : '',
            userId: c.user && (c.user._id || c.user.id) ? String(c.user._id || c.user.id) : undefined
          })) : [];

          return { ...p, comments: mappedComments } as BlogPost;
        }));
        
        if (selectedPost && selectedPost.id === (updated._id || updated.id)) {
          const mappedComments = Array.isArray(updated.comments) ? updated.comments.map((c: any, i: number) => ({
            id: c._id || `c${i}`,
            author: (c.user && (c.user.firstname ? `${c.user.firstname} ${c.user.lastname || ''}`.trim() : c.user.name)) || 'User',
            authorAvatar: generateInitialsAvatar((c.user && (c.user.firstname ? `${c.user.firstname} ${c.user.lastname || ''}`.trim() : c.user.name)) || 'User'),
            content: c.comment || '',
            timestamp: c.createdAt ? new Date(c.createdAt).toLocaleString() : '',
            userId: c.user && (c.user._id || c.user.id) ? String(c.user._id || c.user.id) : undefined
          })) : [];
          
          setSelectedPost({ ...selectedPost, comments: mappedComments } as BlogPost);
        }

        // Follow-up: refresh the post from /api/blog to ensure comment user objects are populated
        try {
          const refRes = await fetchWithRefresh('/api/blog', { method: 'GET' });
          const refJson = await refRes.json();
          if (refJson && refJson.success && Array.isArray(refJson.data)) {
            const fresh = refJson.data.find((b: any) => String(b._id || b.id) === String(updated._id || updated.id));
            if (fresh) {
              const mappedPost: BlogPost = {
                id: fresh._id || fresh.id,
                title: fresh.title,
                description: fresh.content || '',
                image: (fresh.images && fresh.images[0]) || (fresh.product && fresh.product.image) || '',
                author: fresh.author ? ((fresh.author.firstname ? `${fresh.author.firstname} ${fresh.author.lastname || ''}` : fresh.author.name) || 'Unknown') : 'Unknown',
                authorId: fresh.author && (fresh.author._id || fresh.author.id) ? String(fresh.author._id || fresh.author.id) : undefined,
                authorAvatar: generateInitialsAvatar(fresh.author ? ((fresh.author.firstname ? `${fresh.author.firstname} ${fresh.author.lastname || ''}` : fresh.author.name) || 'Unknown') : 'Unknown'),
                timestamp: fresh.createdAt ? new Date(fresh.createdAt).toLocaleString() : '',
                likes: Array.isArray(fresh.likes) ? fresh.likes.length : 0,
                dislikes: Array.isArray(fresh.dislikes) ? fresh.dislikes.length : 0,
                comments: Array.isArray(fresh.comments) ? fresh.comments.map((c: any, i: number) => ({
                  id: c._id || `c${i}`,
                  author: (c.user && (c.user.firstname ? `${c.user.firstname} ${c.user.lastname || ''}`.trim() : c.user.name)) || 'User',
                  authorAvatar: generateInitialsAvatar((c.user && (c.user.firstname ? `${c.user.firstname} ${c.user.lastname || ''}`.trim() : c.user.name)) || 'User'),
                  content: c.comment || '',
                  timestamp: c.createdAt ? new Date(c.createdAt).toLocaleString() : '',
                  userId: c.user && (c.user._id || c.user.id) ? String(c.user._id || c.user.id) : undefined
                })) : [],
                postType: fresh.postType,
                images: fresh.images || [],
                product: fresh.product,
                ingredients: fresh.ingredients || [],
                userReaction: (() => {
                  const uid = getUserId();
                  const liked = Array.isArray(fresh.likes) && fresh.likes.some((u: any) => String((u && (u._id || u))) === String(uid));
                  const disliked = Array.isArray(fresh.dislikes) && fresh.dislikes.some((u: any) => String((u && (u._id || u))) === String(uid));
                  return liked ? 'like' : disliked ? 'dislike' : null;
                })()
              };
              setPosts(prev => prev.map(p => p.id === mappedPost.id ? mappedPost : p));
              if (selectedPost && selectedPost.id === mappedPost.id) setSelectedPost(mappedPost);
            }
          }
        } catch (e) {
          console.warn('Failed to refresh post after comment', e);
        }
      } else {
        // revert optimistic
        setPosts(prevPosts);
        setSelectedPost(prevSelected);
      }
    } catch (err) {
      console.error('Add comment failed', err);
      setPosts(prevPosts);
      setSelectedPost(prevSelected);
    }
  };

  // Enhanced error handling for content submission
  const handleSubmissionError = (error: any, operation: 'create' | 'update' = 'create') => {
    console.error(`${operation} post error:`, error);
    
    let errorMessage = `Failed to ${operation === 'create' ? 'create' : 'update'} post. Please try again.`;
    
    if (error.response) {
      // Server responded with error status
      if (error.response.status === 401) {
        errorMessage = 'You need to be logged in to create a post.';
      } else if (error.response.status === 413) {
        errorMessage = 'Post content is too large. Please reduce the size.';
      } else if (error.response.status === 400) {
        errorMessage = 'Invalid post content. Please check your input.';
      } else if (error.response.status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      }
    } else if (error.request) {
      // Network error
      errorMessage = 'Network error. Please check your connection and try again.';
    }
    
    alert(errorMessage);
    setIsPostButtonDisabled(false);
  };

  const handleCreatePost = async () => {
    if (!isLoggedIn) {
      setSubmitStatus('error');
      setSubmitMessage('You must be signed in to post.');
      return;
    }
    
    // Validate content before submission
    const validation = validateContent(newPost.contentHtml);
    if (!validation.isValid) {
      setSubmitStatus('error');
      setSubmitMessage(validation.message);
      return;
    }
    
    if (!newPost.title.trim()) {
      setSubmitStatus('error');
      setSubmitMessage('Title is required.');
      return;
    }

    // Validate recipe ingredients before allowing publish
    if (newPost.postType === 'Recipe' && !areIngredientsValid(newPost.ingredients)) {
      setSubmitStatus('error');
      setSubmitMessage('Please add at least one ingredient with name, amount > 0, and unit.');
      return;
    }

    // Disable the post button immediately
    setIsPostButtonDisabled(true);
    setSubmitStatus('submitting');
    setSubmitMessage('Posting...');
    
    try {
      // Handle featured image - convert blob URL and upload if present
      let featuredImageUrl: string | undefined = undefined;
      if (newPost.image && newPost.image.startsWith('blob:')) {
        try {
          const response = await fetch(newPost.image);
          const blob = await response.blob();
          const base64Data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          
          // Upload featured image to get Cloudinary URL
          const uploadResponse = await fetchWithRefresh(`${API_BASE_URL}/api/blog/upload-images`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ base64Images: [base64Data] })
          });
          
          const uploadResult = await uploadResponse.json();
          if (uploadResult && uploadResult.success && Array.isArray(uploadResult.urls) && uploadResult.urls[0]) {
            featuredImageUrl = uploadResult.urls[0];
          }
        } catch (error) {
          console.error('Failed to upload featured image:', error);
        }
      } else if (newPost.image && newPost.image.startsWith('http')) {
        // If it's already a URL (Cloudinary), use it directly
        featuredImageUrl = newPost.image;
      }

      // Extract image URLs from the content (they should already be Cloudinary URLs from RTE)
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = newPost.contentHtml;
      const images = tempDiv.querySelectorAll('img');
      const imageUrls: string[] = [];
      
      // Add featured image first if it exists
      if (featuredImageUrl) {
        imageUrls.push(featuredImageUrl);
      }
      
      // Add content images
      images.forEach((img) => {
        const src = img.getAttribute('src');
        if (src && !src.startsWith('data:') && !src.includes('placeholder')) {
          imageUrls.push(src);
        }
      });

      // Resolve productId: newPost.product may be an id, an object, or a product name.
      let resolvedProductId: string | undefined = undefined;
      if (newPost.postType === 'Review' && newPost.product && newPost.product !== 'other') {
        const p = newPost.product as any;
        if (typeof p === 'string') {
          // if it's an id present in productMap, treat as id
          if (productMap && productMap[p]) {
            resolvedProductId = p;
          } else {
            // try to match by name (case-insensitive)
            const found = (allProducts || []).find((prod: any) => prod.id === p || prod._id === p || (typeof prod.name === 'string' && prod.name.toLowerCase() === String(p).toLowerCase()));
            if (found) resolvedProductId = found.id || found._id;
            else {
              // fallback: if string looks like an ObjectId (24 hex chars), use it
              if (/^[a-fA-F0-9]{24}$/.test(p)) resolvedProductId = p;
            }
          }
        } else if (typeof p === 'object' && p) {
          resolvedProductId = p._id || p.id;
        }
      }

      const payload = {
        title: newPost.title.trim(),
        postType: newPost.postType,
        content: newPost.contentHtml,
        images: imageUrls,
        productId: resolvedProductId,
        otherProductName: newPost.postType === 'Review' && newPost.product === 'other' ? newPost.otherProductName : undefined,
        ingredients: newPost.postType === 'Recipe' ? newPost.ingredients : undefined
      };
      console.log('Creating post with payload:', payload);

      const token = localStorage.getItem('accessToken');
      if (!token) {
        setSubmitStatus('error');
        setSubmitMessage('You must be signed in to post.');
        setIsPostButtonDisabled(false); // Re-enable button on error
        return;
      }

      const res2 = await fetchWithRefresh(`${API_BASE_URL}/api/blog`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res2.json();
      if (result && result.success) {
        setSubmitStatus('success');
        setSubmitMessage(result.message || 'Post created successfully!');
        
        // Create the new post with content from RTE
        const post: BlogPost = {
          id: result.blog._id || `p${Date.now()}`,
          title: result.blog.title,
          description: result.blog.content || newPost.contentHtml, // Use the RTE content
          image: result.blog.images && result.blog.images[0] ? result.blog.images[0] : '',
          author: (result.blog.author && (result.blog.author.firstname || result.blog.author.lastname)) ? `${result.blog.author.firstname || ''} ${result.blog.author.lastname || ''}`.trim() : currentUser,
          authorId: result.blog.author && (result.blog.author._id || result.blog.author.id) ? String(result.blog.author._id || result.blog.author.id) : (currentUserId || undefined),
          authorAvatar: currentUserAvatar || '',
          timestamp: 'Just now',
          likes: Array.isArray(result.blog.likes) ? result.blog.likes.length : 0,
          dislikes: Array.isArray(result.blog.dislikes) ? result.blog.dislikes.length : 0,
          comments: [],
          postType: result.blog.postType || newPost.postType || 'Other',
          images: result.blog.images || [],
          product: result.blog.product || undefined,
          ingredients: Array.isArray(result.blog.ingredients) ? result.blog.ingredients : (newPost.postType === 'Recipe' ? newPost.ingredients : []),
          userReaction: null
        };
        setPosts(prevPosts => [post, ...prevPosts]);
        
        // reset form
        setNewPost({ title: '', description: '', image: '', postType: 'Review', product: '', otherProductName: '', ingredients: [], contentHtml: '', images: [] });
        setContentValidation({ isValid: true, message: '' });
        
        // Auto-close modal after brief success display
        setTimeout(() => {
          setShowCreatePost(false);
          setSubmitStatus('idle');
          setSubmitMessage('');
          setIsPostButtonDisabled(false); // Reset button state
        }, 1500);
      } else {
        setSubmitStatus('error');
        setSubmitMessage(result?.message || 'Failed to create post');
        setIsPostButtonDisabled(false); // Re-enable button on error
        console.error('Failed to create blog', result);
      }
    } catch (err) {
      setSubmitStatus('error');
      handleSubmissionError(err, 'create');
    }
  };

  const handleUpdatePost = async () => {
    if (!editingPost) return;
    if (!isLoggedIn) {
      setSubmitStatus('error');
      setSubmitMessage('You must be signed in to edit a post.');
      return;
    }
    
    // Validate content before submission
    const validation = validateContent(editPost.contentHtml);
    if (!validation.isValid) {
      setSubmitStatus('error');
      setSubmitMessage(validation.message);
      return;
    }
    
    if (!editPost.title.trim()) {
      setSubmitStatus('error');
      setSubmitMessage('Title is required.');
      return;
    }

    // Validate recipe ingredients before allowing update
    if (editPost.postType === 'Recipe' && !areIngredientsValid(editPost.ingredients)) {
      setSubmitStatus('error');
      setSubmitMessage('Please add at least one ingredient with name, amount > 0, and unit.');
      return;
    }

    // Disable the post button immediately
    setIsPostButtonDisabled(true);
    setSubmitStatus('submitting');
    setSubmitMessage('Updating post...');
    
    try {
      // Extract image URLs from the content (they should already be Cloudinary URLs)
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = editPost.contentHtml;
      const images = tempDiv.querySelectorAll('img');
      const imageUrls: string[] = [];
      images.forEach((img) => {
        const src = img.getAttribute('src');
        if (src && !src.startsWith('data:') && !src.includes('placeholder')) {
          imageUrls.push(src);
        }
      });

      // Handle featured image - convert blob URL to base64 if present
      let featuredImageBase64: string | undefined = undefined;
      if (editPost.image && editPost.image.startsWith('blob:')) {
        try {
          const response = await fetch(editPost.image);
          const blob = await response.blob();
          featuredImageBase64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          // Remove the data:image/jpeg;base64, prefix to get raw base64
          featuredImageBase64 = featuredImageBase64.split(',')[1];
        } catch (error) {
          console.error('Failed to convert featured image to base64:', error);
        }
      }

      // Resolve productId: editPost.product may be an id, an object, or a product name.
      let resolvedProductId: string | undefined = undefined;
      if (editPost.postType === 'Review' && editPost.product && editPost.product !== 'other') {
        const p = editPost.product as any;
        if (typeof p === 'string') {
          // if it's an id present in productMap, treat as id
          if (productMap && productMap[p]) {
            resolvedProductId = p;
          } else {
            // try to match by name (case-insensitive)
            const found = (allProducts || []).find((prod: any) => prod.id === p || prod._id === p || (typeof prod.name === 'string' && prod.name.toLowerCase() === String(p).toLowerCase()));
            if (found) resolvedProductId = found.id || found._id;
            else {
              // fallback: if string looks like an ObjectId (24 hex chars), use it
              if (/^[a-fA-F0-9]{24}$/.test(p)) resolvedProductId = p;
            }
          }
        } else if (typeof p === 'object' && p) {
          resolvedProductId = p._id || p.id;
        }
      }

      const payload = {
        title: editPost.title.trim(),
        content: editPost.contentHtml,
        image: featuredImageBase64, // Featured image as raw base64
        product: resolvedProductId,
        ingredients: editPost.postType === 'Recipe' ? editPost.ingredients : undefined
      };

      const res = await fetchWithRefresh(`${API_BASE_URL}/protected/blog/${encodeURIComponent(editingPost.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (result && result.success) {
        setSubmitStatus('success');
        setSubmitMessage('Post updated successfully!');
        
        // Create a fresh updated post object to avoid reference issues
        const updatedPost: BlogPost = {
          id: editingPost.id,
          title: result.blog.title,
          description: result.blog.content || editPost.contentHtml,
          image: result.blog.images && result.blog.images[0] ? result.blog.images[0] : editingPost.image,
          author: editingPost.author,
          authorId: editingPost.authorId,
          authorAvatar: editingPost.authorAvatar,
          timestamp: editingPost.timestamp,
          likes: editingPost.likes,
          dislikes: editingPost.dislikes,
          comments: editingPost.comments,
          postType: result.blog.postType || editPost.postType || 'Other',
          images: result.blog.images || editingPost.images,
          product: result.blog.product || editingPost.product,
          ingredients: Array.isArray(result.blog.ingredients) ? result.blog.ingredients : (editPost.postType === 'Recipe' ? editPost.ingredients : editingPost.ingredients),
          userReaction: editingPost.userReaction
        };
        
        // Update posts array
        setPosts(prevPosts => prevPosts.map(p => p.id === editingPost.id ? updatedPost : p));
        
        // Update selectedPost if it exists and matches the edited post
        setSelectedPost(prevSelected => 
          prevSelected && prevSelected.id === editingPost.id ? updatedPost : prevSelected
        );
        
        // Auto-close modal after brief success display
        setTimeout(() => {
          setEditingPost(null);
          setSubmitStatus('idle');
          setSubmitMessage('');
          setIsPostButtonDisabled(false); // Reset button state
        }, 1500);
      } else {
        setSubmitStatus('error');
        setSubmitMessage(result?.message || 'Failed to update post');
        setIsPostButtonDisabled(false); // Re-enable button on error
        console.error('Failed to update blog', result);
      }
    } catch (err) {
      setSubmitStatus('error');
      handleSubmissionError(err, 'update');
    }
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
      setNewPost(prev => ({ ...prev, image: URL.createObjectURL(files[0]) }));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        setNewPost(prev => ({ ...prev, image: URL.createObjectURL(file) }));
      }
    }
    // Reset the input value to allow selecting the same file again
    if (e.target) {
      e.target.value = '';
    }
  };

  const handleEditFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        setEditPost(prev => ({ ...prev, image: URL.createObjectURL(file) }));
      }
    }
    // Reset the input value to allow selecting the same file again
    if (e.target) {
      e.target.value = '';
    }
  };

  const removeImage = () => {
    setNewPost(prev => ({ ...prev, image: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeEditImage = () => {
    setEditPost(prev => ({ ...prev, image: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleLongPressStart = () => {
    setIsLongPressing(true);
    const timer = setTimeout(() => {
      removeImage();
      setIsLongPressing(false);
    }, 800); // 800ms long press duration
    setLongPressTimer(timer);
  };

  const handleLongPressEnd = () => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }
    setIsLongPressing(false);
  };

  const openPostModal = (post: BlogPost) => {
    setSelectedPost(post);
  };

  const navigate = useNavigate();

  const openProductFromPost = (productRef?: any) => {
    if (!productRef) return;
    // productRef may be an id string or a populated object
    let id: string | undefined;
    let productObj: any | undefined;
    if (typeof productRef === 'string') id = productRef;
    else if (productRef && typeof productRef === 'object') {
      productObj = productRef;
      id = productRef._id || productRef.id;
    }

    // Try productMap first (populated by ProductProvider)
    const map = productMap || {};
    if (productObj) {
      setActiveProduct(productObj);
      return;
    }
    const mapped = id ? map[id] : undefined;
    if (mapped) {
      setActiveProduct(mapped);
      return;
    }

    // fallback to navigate to shop page with query so ShopPage can open modal
  if (id) navigate(`/shop?product=${encodeURIComponent(id)}&modal=1`);
  };

  const closeActiveProduct = () => setActiveProduct(null);

  const ingredientClick = (name: string) => {
    // Try to search/navigate to shop and prefill search filter
    navigate(`/shop?search=${encodeURIComponent(name)}`);
  };

  // SafeContent component handles sanitized HTML rendering and inlines product links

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

          {/* Search and Filter Section */}
          <div className="search-filter-section">
            <div className="search-container">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search posts by title, content, or author..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div className="filter-container">
              <FiFilter className="filter-icon" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'recent' | 'liked' | 'Review' | 'Recipe' | 'Other')}
                className="filter-select"
                title="Sort and filter posts"
              >
                <option value="recent">Most Recent</option>
                <option value="liked">Most Liked</option>
                <option value="Review">Reviews</option>
                <option value="Recipe">Recipes</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Create Post Modal */}
          <AnimatePresence>
            {showCreatePost && (
              <motion.div
                className="modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => e.target === e.currentTarget && setShowCreatePost(false)}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
              >
                <motion.div
                  className="create-post-modal simplified"
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                  role="document"
                >
                  {/* Simplified Content */}
                  <div className="simplified-modal-content">
                    {/* Close button and title */}
                    <div className="modal-header-inline">
                      <h3 id="modal-title">Create New Post</h3>
                      <button 
                        className="close-btn" 
                        onClick={() => setShowCreatePost(false)}
                        aria-label="Close modal"
                        type="button"
                      >
                        <FiX />x
                      </button>
                    </div>
                    {/* Error Message */}
                    {submitStatus !== 'idle' && (
                      <div className={`modern-alert ${submitStatus === 'error' ? 'error' : submitStatus === 'success' ? 'success' : 'info'}`} role="status">
                        {submitMessage}
                      </div>
                    )}

                    {/* Post Type Selection - Moved to top */}
                    <div className="post-type-section">
                      <label className="section-label">What are you sharing?</label>
                      <div className="post-type-grid">
                        {(['Review', 'Recipe', 'Other'] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            className={`post-type-card ${newPost.postType === type ? 'active' : ''}`}
                            onClick={() => setNewPost({ ...newPost, postType: type })}
                          >
                            <div className="type-icon">
                              {type === 'Review' && <FiStar />}
                              {type === 'Recipe' && <MdOutlineRestaurantMenu />}
                              {type === 'Other' && <FiUser />}
                            </div>
                            <span>{type}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Title Input */}
                    <div className="input-section">
                      <label className="section-label">Post Title</label>
                      <input
                        type="text"
                        value={newPost.title}
                        onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                        placeholder="Give your post a catchy title..."
                        maxLength={100}
                        className="modern-input"
                      />
                    </div>

                    {/* Image Upload Section */}
                    <div className="image-section">
                      <label className="section-label">Add an Image</label>
                      {newPost.image ? (
                        <div 
                          className={`image-preview-card ${isLongPressing ? 'long-pressing' : ''}`}
                          onMouseDown={handleLongPressStart}
                          onMouseUp={handleLongPressEnd}
                          onMouseLeave={handleLongPressEnd}
                          onTouchStart={handleLongPressStart}
                          onTouchEnd={handleLongPressEnd}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Delete' || e.key === 'Backspace') {
                              removeImage();
                            }
                          }}
                          aria-label="Image preview. Press Delete or Backspace to remove, or hold to remove"
                        >
                          <img src={newPost.image} alt="Preview" className="preview-image" />
                          <div className="image-overlay">
                            <button
                              type="button"
                              className="change-image-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeImage();
                                setTimeout(() => {
                                  fileInputRef.current?.click();
                                }, 100);
                              }}
                            >
                              <FiUpload /> Hold to remove
                            </button>
                          </div>
                          {isLongPressing && (
                            <div className="long-press-indicator">
                              <div className="long-press-progress"></div>
                              <span>Hold to remove</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div
                          className={`upload-card ${isDragOver ? 'drag-over' : ''}`}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <div className="upload-content">
                            <FiUpload className="upload-icon" />
                            <h4>Drop your image here</h4>
                            <p>or click to browse files</p>
                            <span className="file-types">PNG, JPG, GIF up to 10MB</span>
                          </div>
                        </div>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                      />
                    </div>

                    {/* Product Selection for Reviews */}
                    {newPost.postType === 'Review' && (
                      <div className="input-section">
                        <label className="section-label">Select Product</label>
                        <select
                          value={newPost.product || ''}
                          onChange={(e) => setNewPost({ ...newPost, product: e.target.value })}
                          className="modern-select"
                        >
                          <option value="">Choose a product to review...</option>
                          {allProducts.map((product, index) => (
                            <option key={product.id || `product-${index}`} value={product.id}>
                              {product.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Ingredients for Recipes */}
                    {newPost.postType === 'Recipe' && (
                      <div className="ingredients-section">
                        <label className="section-label">Ingredients</label>
                        {!areIngredientsValid(newPost.ingredients) && (
                          <div className="modern-alert error" role="status">
                            Add at least one ingredient with name, amount and unit.
                          </div>
                        )}
                        <div className="ingredients-list">
                          {newPost.ingredients?.map((ingredient, index) => (
                            <div key={index} className="ingredient-row">
                              <input
                                type="text"
                                placeholder="Ingredient name"
                                value={ingredient.name}
                                onChange={(e) => {
                                  const updatedIngredients = [...(newPost.ingredients || [])];
                                  updatedIngredients[index] = { ...ingredient, name: e.target.value };
                                  setNewPost({ ...newPost, ingredients: updatedIngredients });
                                }}
                                className="ingredient-input"
                              />
                              <input
                                type="number"
                                placeholder="Amount"
                                value={ingredient.measure || ''}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  const updatedIngredients = [...(newPost.ingredients || [])];
                                  updatedIngredients[index] = { ...ingredient, measure: value };
                                  setNewPost({ ...newPost, ingredients: updatedIngredients });
                                }}
                                className="ingredient-input measure"
                                min="0"
                                step="0.1"
                              />
                              <select
                                value={ingredient.unit || ''}
                                onChange={(e) => {
                                  const updatedIngredients = [...(newPost.ingredients || [])];
                                  updatedIngredients[index] = { ...ingredient, unit: e.target.value };
                                  setNewPost({ ...newPost, ingredients: updatedIngredients });
                                }}
                                className="ingredient-input unit"
                              >
                                <option value="">Unit</option>
                                <option value="ml">ml</option>
                                <option value="oz">oz</option>
                                <option value="tsp">tsp</option>
                                <option value="tbsp">tbsp</option>
                                <option value="cup">cup</option>
                                <option value="dash">dash</option>
                                <option value="part">part</option>
                                <option value="slice">slice</option>
                                <option value="wedge">wedge</option>
                                <option value="piece">piece</option>
                                <option value="pinch">pinch</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const updatedIngredients = newPost.ingredients?.filter((_, i) => i !== index) || [];
                                  setNewPost({ ...newPost, ingredients: updatedIngredients });
                                }}
                                className="remove-ingredient"
                              >
                                x
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const updatedIngredients = [...(newPost.ingredients || []), { name: '', measure: 0, unit: '' }];
                              setNewPost({ ...newPost, ingredients: updatedIngredients });
                            }}
                            className="add-ingredient"
                          >
                            <FiPlus /> Add Ingredient
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Content Editor */}
                    <div className="content-section">
                      <label className="section-label">Description</label>
                      <div className="editor-wrapper">
                        <BlogRichTextEditor
                          value={newPost.description}
                          onChange={(value) => {
                            setNewPost({ ...newPost, description: value, contentHtml: value });
                            validateContent(value);
                          }}
                          onImageUpload={handleRTEImageUpload}
                          placeholder="Type here..."
                          minHeight={200}
                        />
                        {!contentValidation.isValid && (
                          <div className="validation-error">
                            {contentValidation.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="modal-actions">
                      <button
                        type="button"
                        className="btn-cancel"
                        onClick={() => setShowCreatePost(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn-publish"
                        onClick={handleCreatePost}
                        disabled={isPostButtonDisabled || !contentValidation.isValid || (newPost.postType === 'Recipe' && !areIngredientsValid(newPost.ingredients))}
                      >
                        {submitStatus === 'submitting' ? (
                          <>
                            <div className="loading-spinner" />
                            Publishing...
                          </>
                        ) : (
                          <>
                            <FiPlus /> Publish Post
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Edit Post Modal */}
          <AnimatePresence>
            {editingPost && (
              <motion.div
                className="modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => e.target === e.currentTarget && setEditingPost(null)}
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-modal-title"
              >
                <motion.div
                  className="create-post-modal simplified"
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.9, y: 20 }}
                  role="document"
                >
                  {/* Simplified Content */}
                  <div className="simplified-modal-content">
                    {/* Close button and title */}
                    <div className="modal-header-inline">
                      <h3 id="edit-modal-title">Edit Post</h3>
                      <button 
                        className="close-btn" 
                        onClick={() => setEditingPost(null)}
                        aria-label="Close modal"
                        type="button"
                      >
                        <FiX />x
                      </button>
                    </div>
                    {/* Error Message */}
                    {submitStatus !== 'idle' && (
                      <div className={`modern-alert ${submitStatus === 'error' ? 'error' : submitStatus === 'success' ? 'success' : 'info'}`} role="status">
                        {submitMessage}
                      </div>
                    )}

                    {/* Post Type Selection - Moved to top */}
                    <div className="post-type-section">
                      <label className="section-label">What are you sharing?</label>
                      <div className="post-type-grid">
                        {(['Review', 'Recipe', 'Other'] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            className={`post-type-card ${editPost.postType === type ? 'active' : ''}`}
                            onClick={() => setEditPost({ ...editPost, postType: type })}
                          >
                            <div className="type-icon">
                              {type === 'Review' && <FiStar />}
                              {type === 'Recipe' && <MdOutlineRestaurantMenu />}
                              {type === 'Other' && <FiUser />}
                            </div>
                            <span>{type}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Title Input */}
                    <div className="input-section">
                      <label className="section-label">Post Title</label>
                      <input
                        type="text"
                        value={editPost.title}
                        onChange={(e) => setEditPost({ ...editPost, title: e.target.value })}
                        placeholder="Give your post a catchy title..."
                        maxLength={100}
                        className="modern-input"
                      />
                    </div>

                    {/* Image Upload Section */}
                    <div className="image-section">
                      <label className="section-label">Add an Image</label>
                      {editPost.image ? (
                        <div 
                          className={`image-preview-card ${isLongPressing ? 'long-pressing' : ''}`}
                          onMouseDown={handleLongPressStart}
                          onMouseUp={handleLongPressEnd}
                          onMouseLeave={handleLongPressEnd}
                          onTouchStart={handleLongPressStart}
                          onTouchEnd={handleLongPressEnd}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Delete' || e.key === 'Backspace') {
                              removeEditImage();
                            }
                          }}
                          aria-label="Image preview. Press Delete or Backspace to remove, or hold to remove"
                        >
                          <img src={editPost.image} alt="Preview" className="preview-image" />
                          <div className="image-overlay">
                            <button
                              type="button"
                              className="change-image-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeEditImage();
                                setTimeout(() => {
                                  fileInputRef.current?.click();
                                }, 100);
                              }}
                            >
                              <FiUpload /> Hold to remove
                            </button>
                          </div>
                          {isLongPressing && (
                            <div className="long-press-indicator">
                              <div className="long-press-progress"></div>
                              <span>Hold to remove</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div
                          className={`upload-card ${isDragOver ? 'drag-over' : ''}`}
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <div className="upload-content">
                            <FiUpload className="upload-icon" />
                            <h4>Drop your image here</h4>
                            <p>or click to browse files</p>
                            <span className="file-types">PNG, JPG, GIF up to 10MB</span>
                          </div>
                        </div>
                      )}
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleEditFileSelect}
                        style={{ display: 'none' }}
                      />
                    </div>

                    {/* Product Selection for Reviews */}
                    {editPost.postType === 'Review' && (
                      <div className="input-section">
                        <label className="section-label">Select Product</label>
                        <select
                          value={editPost.product || ''}
                          onChange={(e) => setEditPost({ ...editPost, product: e.target.value })}
                          className="modern-select"
                        >
                          <option value="">Choose a product to review...</option>
                          {allProducts.map((product, index) => (
                            <option key={product.id || `product-${index}`} value={product.id}>
                              {product.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Ingredients for Recipes */}
                    {editPost.postType === 'Recipe' && (
                      <div className="ingredients-section">
                        <label className="section-label">Ingredients</label>
                        {!areIngredientsValid(editPost.ingredients) && (
                          <div className="modern-alert error" role="status">
                            Add at least one ingredient with name, amount and unit.
                          </div>
                        )}
                        <div className="ingredients-list">
                          {editPost.ingredients?.map((ingredient, index) => (
                            <div key={index} className="ingredient-row">
                              <input
                                type="text"
                                placeholder="Ingredient name"
                                value={ingredient.name}
                                onChange={(e) => {
                                  const updatedIngredients = [...(editPost.ingredients || [])];
                                  updatedIngredients[index] = { ...ingredient, name: e.target.value };
                                  setEditPost({ ...editPost, ingredients: updatedIngredients });
                                }}
                                className="ingredient-input"
                              />
                              <input
                                type="number"
                                placeholder="Amount"
                                value={ingredient.measure || ''}
                                onChange={(e) => {
                                  const value = parseFloat(e.target.value) || 0;
                                  const updatedIngredients = [...(editPost.ingredients || [])];
                                  updatedIngredients[index] = { ...ingredient, measure: value };
                                  setEditPost({ ...editPost, ingredients: updatedIngredients });
                                }}
                                className="ingredient-input measure"
                                min="0"
                                step="0.1"
                              />
                              <select
                                value={ingredient.unit || ''}
                                onChange={(e) => {
                                  const updatedIngredients = [...(editPost.ingredients || [])];
                                  updatedIngredients[index] = { ...ingredient, unit: e.target.value };
                                  setEditPost({ ...editPost, ingredients: updatedIngredients });
                                }}
                                className="ingredient-input unit"
                              >
                                <option value="">Unit</option>
                                <option value="ml">ml</option>
                                <option value="oz">oz</option>
                                <option value="tsp">tsp</option>
                                <option value="tbsp">tbsp</option>
                                <option value="cup">cup</option>
                                <option value="dash">dash</option>
                                <option value="part">part</option>
                                <option value="slice">slice</option>
                                <option value="wedge">wedge</option>
                                <option value="piece">piece</option>
                                <option value="pinch">pinch</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  const updatedIngredients = editPost.ingredients?.filter((_, i) => i !== index) || [];
                                  setEditPost({ ...editPost, ingredients: updatedIngredients });
                                }}
                                className="remove-ingredient"
                              >
                                x
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => {
                              const updatedIngredients = [...(editPost.ingredients || []), { name: '', measure: 0, unit: '' }];
                              setEditPost({ ...editPost, ingredients: updatedIngredients });
                            }}
                            className="add-ingredient"
                          >
                            <FiPlus /> Add Ingredient
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Content Editor */}
                    <div className="content-section">
                      <label className="section-label">Description</label>
                      <div className="editor-wrapper">
                        <BlogRichTextEditor
                          value={editPost.description}
                          onChange={(value) => {
                            setEditPost({ ...editPost, description: value, contentHtml: value });
                            validateContent(value);
                          }}
                          onImageUpload={handleRTEImageUpload}
                          placeholder="Type here..."
                          minHeight={200}
                        />
                        {!contentValidation.isValid && (
                          <div className="validation-error">
                            {contentValidation.message}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="modal-actions">
                      <button
                        type="button"
                        className="btn-cancel"
                        onClick={() => setEditingPost(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn-publish"
                        onClick={handleUpdatePost}
                        disabled={isPostButtonDisabled || !contentValidation.isValid || (editPost.postType === 'Recipe' && !areIngredientsValid(editPost.ingredients))}
                      >
                        {submitStatus === 'submitting' ? (
                          <>
                            <div className="loading-spinner" />
                            Updating...
                          </>
                        ) : (
                          <>
                            <FiEdit /> Update Post
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Posts Feed */}
          <div className="posts-feed">
            {filteredPosts.length === 0 && searchTerm ? (
              <div className="no-results">
                <p>No posts found matching "{searchTerm}"</p>
              </div>
            ) : (
              filteredPosts.map((post, index) => (
                <motion.article
                key={post.id || `post-${index}`}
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
                  <div className="post-type-badge">
                    {post.postType === 'Review' && <FiStar />}
                    {post.postType === 'Recipe' && <MdOutlineRestaurantMenu />}
                    {post.postType === 'Other' && <FiFileText />}
                    <span>{post.postType}</span>
                  </div>
                </div>

                <div className="post-content">
                  <h2 className="post-title">{post.title}</h2>
                  {post.image && (
                    <div className="post-image">
                      <img src={post.image} alt={post.title} />
                    </div>
                  )}
                  {/* Description hidden in feed */}
                  {post.postType === 'Review' && (post as any).product && (
                    <div style={{ marginTop: 8 }}>
                      <button className="btn-secondary small" onClick={(e) => { e.stopPropagation(); openProductFromPost((post as any).product._id || (post as any).product); }}>View Product</button>
                    </div>
                  )}
                </div>

                <div className="post-actions" onClick={(e) => e.stopPropagation()}>
                  <div className="reaction-buttons">
                    <button
                       className={`reaction-btn ${post.userReaction === 'like' ? 'active like-active' : ''}`}
                       onClick={() => handleReaction(post.id, 'like')}
                       disabled={!isLoggedIn}
                     >
                       <BiLike />
                       <span>{post.likes}</span>
                     </button>
                     
                     <button
                       className={`reaction-btn ${post.userReaction === 'dislike' ? 'active dislike-active' : ''}`}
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
                    {canDeletePost(post) && (
                      <button
                        className="reaction-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          deletePost(post.id);
                        }}
                        title="Delete post"
                        style={{ color: 'crimson' }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {/* Comment Input Section for Non-Modal View */}
                {showCommentInput[post.id] && isLoggedIn && (
                  <div className="comment-form" onClick={(e) => e.stopPropagation()}>
                    <img src={currentUserAvatar} alt="You" className="comment-avatar" />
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
                    {post.comments.slice(-2).map((comment) => (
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
            ))
            )}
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
                  <div className="post-type-badge">
                    {selectedPost.postType === 'Review' && <FiStar />}
                    {selectedPost.postType === 'Recipe' && <MdOutlineRestaurantMenu />}
                    {selectedPost.postType === 'Other' && <FiFileText />}
                    <span>{selectedPost.postType}</span>
                  </div>
                </div>

                <div className="post-content">
                  <div className="post-title-container">
                    <h1 className="post-title-main">{selectedPost.title}</h1>
                    <div className="post-title-decoration"></div>
                  </div>
                  
                  {/* Enhanced Thumbnail Display */}
                  {selectedPost.image && (
                    <div className="post-hero-image">
                      <div className="hero-image-container">
                        <img src={selectedPost.image} alt={selectedPost.title} className="hero-image" />
                        <div className="image-overlay-shine"></div>
                      </div>
                      <div className="image-caption">
                        <span className="caption-text">Featured Image</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Content Body with Enhanced Styling */}
                  <div className="post-content-body">
                    <div className="content-header-decoration">
                      <div className="decoration-line"></div>
                      <div className="content-icon">📖</div>
                      <div className="decoration-line"></div>
                    </div>
                    
                    <div className="content-text-container">
                      <SafeContent html={selectedPost.description || ''} />
                    </div>
                    
                    {/* Content Footer */}
                    <div className="content-footer-decoration">
                      <div className="decoration-dots"></div>
                    </div>
                  </div>
                  
                  {selectedPost.postType === 'Review' && (selectedPost as any).product && (
                    <div className="post-product-section">
                      <div className="product-section-header">
                        <div className="product-icon">🏷️</div>
                        <h3 className="product-section-title">Product Review</h3>
                        <div className="product-decoration"></div>
                      </div>
                      <div className="product-action-card">
                        <button className="btn-primary" onClick={() => openProductFromPost((selectedPost as any).product._id || (selectedPost as any).product)}>
                          View Product Details
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedPost.postType === 'Recipe' && selectedPost.ingredients && Array.isArray((selectedPost as any).ingredients) && (
                    <div className="recipe-ingredients-section">
                      <div className="recipe-header">
                        <div className="recipe-icon">
                          <MdOutlineRestaurantMenu />
                        </div>
                        <h3 className="recipe-title">Ingredients</h3>
                        <div className="recipe-decoration"></div>
                      </div>
                      <div className="ingredients-grid">
                        {selectedPost.ingredients.map((ing: any, idx: number) => (
                          <div key={idx} className="ingredient-card">
                            <div className="ingredient-content">
                              <div className="ingredient-name">
                                {ing.name ? (
                                  <button className="link-like ingredient-link" onClick={() => ingredientClick(ing.name)}>
                                    {ing.name}
                                  </button>
                                ) : null}
                              </div>
                              <div className="ingredient-measure">
                                {ing.measure && ing.unit ? `${ing.measure} ${ing.unit}` : ing.measure ? `${ing.measure}` : ing.unit ? `${ing.unit}` : ''}
                              </div>
                            </div>
                            <div className="ingredient-divider"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="post-actions">
                  <div className="reaction-buttons">
                    <button
                      className={`reaction-btn ${selectedPost.userReaction === 'like' ? 'active like-active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReaction(selectedPost.id, 'like');
                      }}
                      disabled={!isLoggedIn}
                    >
                      <BiLike />
                      <span>{selectedPost.likes}</span>
                    </button>
                    
                    <button
                      className={`reaction-btn ${selectedPost.userReaction === 'dislike' ? 'active dislike-active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReaction(selectedPost.id, 'dislike');
                      }}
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
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShare(selectedPost.id);
                      }}
                    >
                      <FiShare2 />
                    </button>
                    {selectedPost && canEditPost(selectedPost) && (
                      <button
                        className="reaction-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditPost(selectedPost);
                        }}
                        title="Edit post"
                        style={{ color: '#007bff' }}
                      >
                        Edit
                      </button>
                    )}
                    {selectedPost && canDeletePost(selectedPost) && (
                      <button className="reaction-btn" onClick={() => deletePost(selectedPost.id)} style={{ color: 'crimson' }}>Delete</button>
                    )}
                  </div>
                </div>

                {/* Full Comments Section in Modal */}
                <div className="comments-section">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h4>Comments ({selectedPost.comments.length})</h4>
                    <select
                      value={commentSort[selectedPost.id] || 'all'}
                      onChange={(e) => setCommentSort(prev => ({ ...prev, [selectedPost.id]: e.target.value as 'newest' | 'all' }))}
                      className="filter-select"
                      title="Sort comments"
                    >
                      <option value="newest">Newest</option>
                      <option value="all">All comments</option>
                    </select>
                  </div>
                  {(((commentSort[selectedPost.id] || 'all') === 'newest'
                    ? [...selectedPost.comments].sort((a, b) => {
                        const taRaw: any = (a as any).createdAt || a.timestamp;
                        const tbRaw: any = (b as any).createdAt || b.timestamp;
                        const ta = taRaw ? new Date(String(taRaw)).getTime() : 0;
                        const tb = tbRaw ? new Date(String(tbRaw)).getTime() : 0;
                        return (isNaN(tb) ? 0 : tb) - (isNaN(ta) ? 0 : ta);
                      })
                    : selectedPost.comments)).map((comment) => (
                    <div key={comment.id} className="comment">
                      <img src={comment.authorAvatar} alt={comment.author} className="comment-avatar" />
                      <div className="comment-content">
                        <div className="comment-header">
                          <span className="comment-author">{comment.author}</span>
                          <span className="comment-timestamp">{comment.timestamp}</span>
                          {(currentUserId && (comment as any).userId === currentUserId) && (
                            <div className="comment-actions">
                              <button
                                className="comment-menu-btn"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCommentDropdownOpen(prev => ({
                                    ...prev,
                                    [comment.id]: !prev[comment.id]
                                  }));
                                }}
                                title="More options"
                              >
                                ⋯
                              </button>
                              {commentDropdownOpen[comment.id] && (
                                <div className="comment-dropdown">
                                  <button
                                    className="comment-dropdown-item delete"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setCommentDropdownOpen(prev => ({
                                        ...prev,
                                        [comment.id]: false
                                      }));
                                      deleteComment(selectedPost.id, comment.id);
                                    }}
                                    title="Delete comment"
                                  >
                                    <FiTrash2 />
                                    Delete
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <p className="comment-text">{comment.content}</p>
                      </div>
                    </div>
                  ))}

                  {isLoggedIn && (
                    <div className="comment-form">
                      <img src={currentUserAvatar} alt="You" className="comment-avatar" />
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
      {activeProduct && (
        <ProductModal product={activeProduct} onClose={closeActiveProduct} />
      )}

    </div>
  );
};

export default BlogPage;