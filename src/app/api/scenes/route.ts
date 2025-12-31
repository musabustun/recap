import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { 
  getAllScenes, 
  createScene, 
  updateScene, 
  deleteScene, 
  reorderScenes 
} from '@/lib/db';
import type { CreateSceneInput, UpdateSceneInput } from '@/types';

// Helper to check authentication
async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('admin_session');
  
  if (!sessionCookie) return false;
  
  try {
    const session = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
    return session.authenticated && session.expiresAt > Date.now();
  } catch {
    return false;
  }
}

// GET all scenes (public)
export async function GET() {
  try {
    const scenes = getAllScenes();
    return NextResponse.json({ success: true, data: scenes });
  } catch (error) {
    console.error('Error fetching scenes:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch scenes' },
      { status: 500 }
    );
  }
}

// POST create new scene (admin only)
export async function POST(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body: CreateSceneInput = await request.json();

    // Validate required fields
    if (!body.title || !body.date || !body.media_type || !body.media_url) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const scene = createScene(body);
    return NextResponse.json({ success: true, data: scene }, { status: 201 });
  } catch (error) {
    console.error('Error creating scene:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create scene' },
      { status: 500 }
    );
  }
}

// PUT update scene (admin only)
export async function PUT(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body: UpdateSceneInput = await request.json();

    if (!body.id) {
      return NextResponse.json(
        { success: false, error: 'Scene ID is required' },
        { status: 400 }
      );
    }

    const scene = updateScene(body);
    
    if (!scene) {
      return NextResponse.json(
        { success: false, error: 'Scene not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: scene });
  } catch (error) {
    console.error('Error updating scene:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update scene' },
      { status: 500 }
    );
  }
}

// DELETE scene (admin only)
export async function DELETE(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Scene ID is required' },
        { status: 400 }
      );
    }

    const deleted = deleteScene(parseInt(id, 10));
    
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Scene not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting scene:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete scene' },
      { status: 500 }
    );
  }
}

// PATCH reorder scenes (admin only)
export async function PATCH(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { orderedIds } = body;

    if (!Array.isArray(orderedIds)) {
      return NextResponse.json(
        { success: false, error: 'orderedIds must be an array' },
        { status: 400 }
      );
    }

    reorderScenes(orderedIds);
    const scenes = getAllScenes();

    return NextResponse.json({ success: true, data: scenes });
  } catch (error) {
    console.error('Error reordering scenes:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to reorder scenes' },
      { status: 500 }
    );
  }
}
