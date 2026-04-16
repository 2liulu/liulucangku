import { NextResponse } from 'next/server';

export async function GET() {
  try {
    return NextResponse.json(global.gameRanks);
  } catch (e) {
    return NextResponse.json({
      easy: [],
      normal: [],
      hard: []
    });
  }
}