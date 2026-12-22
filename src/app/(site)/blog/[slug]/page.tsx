import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllPosts, getPost } from "@/lib/blog";
import { renderMarkdown } from "@/lib/markdown";
import { PostPage } from "@/components/site/Journal";

export function generateStaticParams() {
  return getAllPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post
    ? {
        title: post.title,
        description: post.description,
        alternates: {
          canonical: `/blog/${post.slug}`,
        },
        openGraph: {
          type: "article",
          url: `https://cemyildiz.net/blog/${post.slug}`,
          publishedTime: post.date,
          title: `${post.title} | Cem Yıldız`,
          description: post.description,
          images: ["/masa/og.jpg"],
        },
      }
    : {};
}

export default async function Post({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const { content, ...summary } = post;
  return <PostPage post={summary} html={renderMarkdown(content)} />;
}
