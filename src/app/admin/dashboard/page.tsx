'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import Image from 'next/image';
import type { Scene, AnimationStyle } from '@/types';

interface SceneFormData {
  title: string;
  date: string;
  media_type: 'photo' | 'video' | 'live_photo';
  media_url: string;
  caption: string;
  animation_style: AnimationStyle;
  statistics: string;
}

const emptyForm: SceneFormData = {
  title: '',
  date: '',
  media_type: 'photo',
  media_url: '',
  caption: '',
  animation_style: 'fade',
  statistics: '',
};

export default function AdminDashboard() {
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingScene, setEditingScene] = useState<Scene | null>(null);
  const [formData, setFormData] = useState<SceneFormData>(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const router = useRouter();

  const fetchScenes = useCallback(async () => {
    try {
      const response = await fetch('/api/scenes');
      const data = await response.json();
      if (data.success) {
        setScenes(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch scenes:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScenes();
  }, [fetchScenes]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    router.push('/admin');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      const data = await response.json();

      if (data.success) {
        setFormData(prev => ({
          ...prev,
          media_url: data.data.url,
          media_type: data.data.type,
        }));
        showMessage('success', 'File uploaded successfully!');
      } else {
        showMessage('error', data.error || 'Upload failed');
      }
    } catch {
      showMessage('error', 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const url = '/api/scenes';
      const method = editingScene ? 'PUT' : 'POST';
      const body = editingScene 
        ? { id: editingScene.id, ...formData }
        : formData;

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (data.success) {
        showMessage('success', `Scene ${editingScene ? 'updated' : 'created'} successfully!`);
        setShowEditor(false);
        setEditingScene(null);
        setFormData(emptyForm);
        fetchScenes();
      } else {
        showMessage('error', data.error || 'Failed to save scene');
      }
    } catch {
      showMessage('error', 'Failed to save scene. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (scene: Scene) => {
    setEditingScene(scene);
    setFormData({
      title: scene.title,
      date: scene.date,
      media_type: scene.media_type,
      media_url: scene.media_url,
      caption: scene.caption || '',
      animation_style: scene.animation_style,
      statistics: scene.statistics || '',
    });
    setShowEditor(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this scene?')) return;

    try {
      const response = await fetch(`/api/scenes?id=${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        showMessage('success', 'Scene deleted successfully!');
        fetchScenes();
      } else {
        showMessage('error', data.error || 'Failed to delete scene');
      }
    } catch {
      showMessage('error', 'Failed to delete scene. Please try again.');
    }
  };

  const handleReorder = async (newOrder: Scene[]) => {
    setScenes(newOrder);
    
    try {
      await fetch('/api/scenes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: newOrder.map(s => s.id) }),
      });
    } catch {
      showMessage('error', 'Failed to save order');
      fetchScenes();
    }
  };

  const openNewScene = () => {
    setEditingScene(null);
    setFormData(emptyForm);
    setShowEditor(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-deep">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="text-4xl"
        >
          ⏳
        </motion.div>
      </div>
    );
  }

  return (
    <div className="admin-container">
      {/* Header */}
      <header className="admin-header">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Memory Dashboard</h1>
          <p className="text-text-muted text-sm mt-1">Manage your 2025 memories</p>
        </div>
        <div className="flex gap-3">
          <a
            href="/"
            target="_blank"
            className="btn-secondary text-sm"
          >
            👁️ Preview
          </a>
          <button onClick={handleLogout} className="btn-secondary text-sm">
            🚪 Logout
          </button>
        </div>
      </header>

      {/* Message toast */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-500/20 border border-green-500/30 text-green-400'
                : 'bg-red-500/20 border border-red-500/30 text-red-400'
            }`}
          >
            {message.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-subtle p-4 text-center">
          <div className="text-3xl font-bold text-primary-400">{scenes.length}</div>
          <div className="text-text-muted text-sm">Total Scenes</div>
        </div>
        <div className="glass-subtle p-4 text-center">
          <div className="text-3xl font-bold text-accent-gold">
            {scenes.filter(s => s.media_type === 'photo').length}
          </div>
          <div className="text-text-muted text-sm">Photos</div>
        </div>
        <div className="glass-subtle p-4 text-center">
          <div className="text-3xl font-bold text-accent-rose">
            {scenes.filter(s => s.media_type === 'video').length}
          </div>
          <div className="text-text-muted text-sm">Videos</div>
        </div>
        <div className="glass-subtle p-4 text-center">
          <button
            onClick={openNewScene}
            className="text-2xl hover:scale-110 transition-transform"
          >
            ➕
          </button>
          <div className="text-text-muted text-sm">Add Scene</div>
        </div>
      </div>

      {/* Scenes list */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-text-primary">Scenes</h2>
          <span className="text-text-muted text-sm">Drag to reorder</span>
        </div>

        {scenes.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <span className="text-5xl mb-4 block">📷</span>
            <h3 className="text-xl text-text-primary mb-2">No scenes yet</h3>
            <p className="text-text-secondary mb-4">Add your first memory to get started</p>
            <button onClick={openNewScene} className="btn-primary">
              Add First Scene
            </button>
          </div>
        ) : (
          <Reorder.Group axis="y" values={scenes} onReorder={handleReorder} className="space-y-3">
            {scenes.map((scene) => (
              <Reorder.Item
                key={scene.id}
                value={scene}
                className="glass-card p-4 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center gap-4">
                  {/* Drag handle */}
                  <div className="text-text-muted">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M7 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm6-12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm0 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
                    </svg>
                  </div>

                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-bg-surface flex-shrink-0">
                    {scene.media_type === 'video' ? (
                      <video
                        src={scene.media_url}
                        className="w-full h-full object-cover"
                        muted
                      />
                    ) : (
                      <Image
                        src={scene.media_url}
                        alt={scene.title}
                        width={64}
                        height={64}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-text-primary truncate">{scene.title}</h3>
                    <p className="text-text-muted text-sm">
                      {new Date(scene.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>

                  {/* Type badge */}
                  <span className="px-2 py-1 rounded-full text-xs bg-bg-surface text-text-secondary">
                    {scene.media_type === 'photo' ? '📷' : scene.media_type === 'video' ? '🎬' : '✨'}
                    {' '}{scene.animation_style}
                  </span>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(scene)}
                      className="p-2 hover:bg-bg-surface rounded-lg transition-colors"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(scene.id)}
                      className="p-2 hover:bg-red-500/10 rounded-lg transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>
        )}
      </div>

      {/* Scene editor modal */}
      <AnimatePresence>
        {showEditor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowEditor(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold gradient-text">
                  {editingScene ? 'Edit Scene' : 'New Scene'}
                </h2>
                <button
                  onClick={() => setShowEditor(false)}
                  className="p-2 hover:bg-bg-surface rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Media upload */}
                <div>
                  <label className="form-label">Media</label>
                  <div className="drop-zone relative">
                    <input
                      type="file"
                      accept="image/*,video/*"
                      onChange={handleFileUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      disabled={uploading}
                    />
                    {uploading ? (
                      <div className="text-center py-4">
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="text-2xl inline-block"
                        >
                          ⏳
                        </motion.span>
                        <p className="text-text-secondary mt-2">Uploading...</p>
                      </div>
                    ) : formData.media_url ? (
                      <div className="text-center py-4">
                        <span className="text-4xl">
                          {formData.media_type === 'video' ? '🎬' : '📷'}
                        </span>
                        <p className="text-text-secondary mt-2 truncate max-w-xs mx-auto">
                          {formData.media_url}
                        </p>
                        <p className="text-text-muted text-sm mt-1">Click to replace</p>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <span className="text-4xl">📁</span>
                        <p className="text-text-secondary mt-2">Drop file here or click to upload</p>
                        <p className="text-text-muted text-sm">Images or videos up to 100MB</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title */}
                <div>
                  <label htmlFor="title" className="form-label">Title *</label>
                  <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="form-input"
                    placeholder="Our first date..."
                    required
                  />
                </div>

                {/* Date */}
                <div>
                  <label htmlFor="date" className="form-label">Date *</label>
                  <input
                    type="date"
                    id="date"
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    className="form-input"
                    required
                  />
                </div>

                {/* Caption */}
                <div>
                  <label htmlFor="caption" className="form-label">Caption</label>
                  <textarea
                    id="caption"
                    value={formData.caption}
                    onChange={(e) => setFormData(prev => ({ ...prev, caption: e.target.value }))}
                    className="form-input min-h-[100px] resize-y"
                    placeholder="The moment we knew..."
                  />
                </div>

                {/* Animation style */}
                <div>
                  <label htmlFor="animation" className="form-label">Animation Style</label>
                  <select
                    id="animation"
                    value={formData.animation_style}
                    onChange={(e) => setFormData(prev => ({ 
                      ...prev, 
                      animation_style: e.target.value as AnimationStyle 
                    }))}
                    className="form-input form-select"
                  >
                    <option value="fade">Fade - Soft crossfade</option>
                    <option value="slide">Slide - Slide from right</option>
                    <option value="zoom">Zoom - Zoom in from center</option>
                    <option value="reveal">Reveal - Curtain reveal</option>
                  </select>
                </div>

                {/* Statistics (JSON) */}
                <div>
                  <label htmlFor="statistics" className="form-label">
                    Statistics (JSON)
                    <span className="text-text-muted font-normal ml-2">Optional</span>
                  </label>
                  <textarea
                    id="statistics"
                    value={formData.statistics}
                    onChange={(e) => setFormData(prev => ({ ...prev, statistics: e.target.value }))}
                    className="form-input min-h-[80px] resize-y font-mono text-sm"
                    placeholder='[{"icon": "📞", "value": 400, "label": "Hours on FaceTime", "suffix": "hrs"}]'
                  />
                  <p className="text-text-muted text-xs mt-1">
                    Array of statistics cards with icon, value, label, and optional suffix
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowEditor(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || !formData.media_url || !formData.title || !formData.date}
                    className="btn-primary flex-1"
                  >
                    {saving ? 'Saving...' : editingScene ? 'Update Scene' : 'Create Scene'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
