import { getAllPosts } from "@/lib/blog";
import { getPublications, statusLabel } from "@/lib/publications";
import { HomeClient } from "@/components/home/HomeClient";

export default function Home() {
  const updates = getPublications()
    .slice(0, 3)
    .map((entry) => ({
      ...entry,
      status: statusLabel(entry.status),
    }));
  const posts = getAllPosts().slice(0, 4);

  return <HomeClient updates={updates} posts={posts} />;
}
