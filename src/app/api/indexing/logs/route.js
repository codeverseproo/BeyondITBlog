import { NextResponse } from 'next/server';
import indexingLogger from '@/src/utils/indexingLogger';

export async function GET() {
  try {
    const logs = await indexingLogger.getRecentLogs(100);
    
    return NextResponse.json({
      logs: logs.reverse() // Show most recent first
    });
  } catch (error) {
    console.error('Failed to fetch logs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch logs' },
      { status: 500 }
    );
  }
}
