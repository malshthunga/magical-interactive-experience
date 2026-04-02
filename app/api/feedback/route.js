import { adminDb } from "@/lib/firebaseAdmin";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();

    const { content, title, name, eventId, sectionId } = body;

    // basic validation 
    if (!content || !eventId || !sectionId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // trim input
    const cleanContent = content.trim();

    if (cleanContent.length === 0) {
      return NextResponse.json(
        { error: "Empty content" },
        { status: 400 }
      );
    }

    // simple anti spam
    if (cleanContent.length > 300) {
      return NextResponse.json(
        { error: "Message too long" },
        { status: 400 }
      );
    }

    //write to firestore
    await adminDb
      .collection("events")
      .doc(eventId)
      .collection("sections")
      .doc(sectionId)
      .collection("feedbacks")
      .add({
        content: cleanContent,
        title: title || "",
        name: name || "Anonymous",
        eventId,
        sectionId,
        approved: false, 
        createdAt: new Date(),
      });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API ERROR:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}