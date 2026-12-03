import type { Metadata } from "next";
import { getAllPosts } from "@/lib/blog";
import { BlogIndexClient } from "@/components/journal/BlogClients";

export const metadata: Metadata = {
  title: "Seçilmiş yazılar",
  description: "Makine öğrenmesi yolculuğundan seçilmiş teknik notlar.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    type: "website",
    url: "https://cemyildiz.net/blog",
    title: "Seçilmiş yazılar | Cem Yıldız",
    description: "Makine öğrenmesi yolculuğundan seçilmiş teknik notlar.",
    images: ["/images/profile.jpg"],
  },
};

export default function Blog() {
  const posts = getAllPosts();
  return <BlogIndexClient posts={posts} />;
}
