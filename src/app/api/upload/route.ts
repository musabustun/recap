import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { MEDIA_CONFIG } from '@/lib/constants';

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

// Determine media type from MIME type
function getMediaType(mimeType: string): 'photo' | 'video' | null {
  if (MEDIA_CONFIG.allowedImageTypes.includes(mimeType)) {
    return 'photo';
  }
  if (MEDIA_CONFIG.allowedVideoTypes.includes(mimeType)) {
    return 'video';
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file uploaded' },
        { status: 400 }
      );
    }

    // Check file size
    if (file.size > MEDIA_CONFIG.maxFileSize) {
      return NextResponse.json(
        { success: false, error: 'File too large. Maximum size is 100MB.' },
        { status: 400 }
      );
    }

    // Check file type
    const mediaType = getMediaType(file.type);
    if (!mediaType) {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Only images and videos are allowed.' },
        { status: 400 }
      );
    }

    // Generate unique filename
    const ext = path.extname(file.name);
    const filename = `${uuidv4()}${ext}`;

    // Ensure uploads directory exists
    const uploadDir = path.join(process.cwd(), 'public', MEDIA_CONFIG.uploadDir);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Write file
    const buffer = Buffer.from(await file.arrayBuffer());
    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, buffer);

    // Return URL
    const url = `/${MEDIA_CONFIG.uploadDir}/${filename}`;

    return NextResponse.json({
      success: true,
      data: {
        url,
        type: mediaType,
        filename: file.name,
        size: file.size,
      },
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}
