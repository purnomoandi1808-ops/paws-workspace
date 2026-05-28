/**
 * Session API Routes
 *
 * GET  /api/sessions     — List all sessions for current user
 * POST /api/sessions     — Create new session
 * PUT  /api/sessions/:id — Update session (title, pin)
 * DEL  /api/sessions/:id — Delete session
 */

import express from 'express';
import { createClient } from '@supabase/supabase-js';

const router = express.Router();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Simple session-based auth (in production, use proper JWT)
function getSessionUserId(req) {
  // For now, return from header; replace with real auth in production
  return req.headers['x-user-id'];
}

// GET /api/sessions — List sessions
router.get('/', async (req, res) => {
  try {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sessions — Create session
router.post('/', async (req, res) => {
  try {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { title = 'New Chat' } = req.body;

    const { data, error } = await supabase
      .from('sessions')
      .insert({ user_id: userId, title })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/sessions/:id — Update session
router.put('/:id', async (req, res) => {
  try {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { title, is_pinned } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (is_pinned !== undefined) updates.is_pinned = is_pinned;
    updates.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('sessions')
      .update(updates)
      .eq('id', req.params.id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/sessions/:id — Delete session
router.delete('/:id', async (req, res) => {
  try {
    const userId = getSessionUserId(req);
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { error } = await supabase
      .from('sessions')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', userId);

    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
