import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { projectViews, blogViews } from "@/db/schema/views";
import { eq, sql } from "drizzle-orm";

function resolveTable(type: string | null) {
  if (type === "project") return projectViews;
  if (type === "blog") return blogViews;
  return null;
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const slug = searchParams.get("slug");
  const table = resolveTable(searchParams.get("type"));

  if (!table) {
    return NextResponse.json(
      { error: "Invalid or missing type parameter" },
      { status: 400 }
    );
  }

  try {
    const db = getDb();

    if (!slug) {
      const rows = await db
        .select({ slug: table.slug, views: table.views })
        .from(table);

      const viewsMap: Record<string, number> = {};
      for (const row of rows) {
        viewsMap[row.slug] = row.views;
      }

      return NextResponse.json(
        { views: viewsMap },
        {
          headers: {
            "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
          },
        }
      );
    }

    const result = await db
      .select({ views: table.views })
      .from(table)
      .where(eq(table.slug, slug))
      .limit(1);

    const count = result.length > 0 ? result[0].views : 0;
    return NextResponse.json(
      { views: count },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    console.error("Error fetching views:", error);
    return NextResponse.json(
      { error: "Failed to fetch views" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const slug = searchParams.get("slug");
  const table = resolveTable(searchParams.get("type"));

  if (!slug || !table) {
    return NextResponse.json(
      { error: "Missing or invalid slug/type parameter" },
      { status: 400 }
    );
  }

  try {
    const db = getDb();

    const updated = await db
      .update(table)
      .set({
        views: sql`${table.views} + 1`,
        lastUpdated: new Date(),
      })
      .where(eq(table.slug, slug))
      .returning({ views: table.views });

    if (updated.length > 0) {
      return NextResponse.json({ views: updated[0].views });
    }

    const inserted = await db
      .insert(table)
      .values({ slug, views: 1 })
      .returning({ views: table.views });

    return NextResponse.json({ views: inserted[0]?.views ?? 1 });
  } catch (error) {
    console.error("Error updating views:", error);
    return NextResponse.json(
      { error: "Failed to update views" },
      { status: 500 }
    );
  }
}
