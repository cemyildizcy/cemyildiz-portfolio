import type { Metadata } from "next";
import { getAllPosts } from "@/lib/blog";
import { PostList } from "@/components/site/Journal";

export const metadata: Metadata = {
  title: "Yazılar",
  description: "Veri sızıntısı, çapraz doğrulama, metrik seçimi, kalibrasyon ve aşırı öğrenme üzerine Türkçe yazılar.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    type: "website",
    url: "https://cemyildiz.net/blog",
    title: "Yazılar | Cem Yıldız",
    description: "Veri sızıntısı, çapraz doğrulama, metrik seçimi, kalibrasyon ve aşırı öğrenme üzerine Türkçe yazılar.",
    images: ["/masa/og.jpg"],
  },
};

export default function Blog() {
  const posts = getAllPosts().map(({ slug, title, date, description, tags, readTime }) => ({ slug, title, date, description, tags, readTime }));
  return <PostList posts={posts} />;
}
