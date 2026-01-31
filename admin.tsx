
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import LoginForm from './components/admin/LoginForm';
import AdminLayout from './components/admin/AdminLayout';
import PostsList from './components/admin/PostsList';
import PostEditor from './components/admin/PostEditor';
import { adminAuthService } from './services/adminAuthService';

const AdminApp: React.FC = () => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentRoute, setCurrentRoute] = useState<'posts' | 'new-post' | 'edit-post'>('posts');
  const [editingPostId, setEditingPostId] = useState<string | null>(null);

  useEffect(() => {
    // Check initial session
    adminAuthService.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = adminAuthService.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!session) {
    return <LoginForm />;
  }

  const navigateToEdit = (id: string) => {
    setEditingPostId(id);
    setCurrentRoute('edit-post');
  };

  const navigateToNew = () => {
    setEditingPostId(null);
    setCurrentRoute('new-post');
  };

  const navigateToList = () => {
    setEditingPostId(null);
    setCurrentRoute('posts');
  };

  return (
    <AdminLayout 
      currentRoute={currentRoute} 
      onNavigate={navigateToList}
      userEmail={session.user.email}
    >
      {currentRoute === 'posts' && (
        <PostsList onEdit={navigateToEdit} onNew={navigateToNew} />
      )}
      {(currentRoute === 'new-post' || currentRoute === 'edit-post') && (
        <PostEditor 
          postId={editingPostId} 
          onSave={navigateToList} 
          onCancel={navigateToList} 
        />
      )}
    </AdminLayout>
  );
};

const rootElement = document.getElementById('admin-root');
if (rootElement) {
  createRoot(rootElement).render(<AdminApp />);
}
