import { getAllPosts } from "@/lib/blog";
import { getPublications } from "@/lib/publications";
import { HomePage } from "@/components/site/HomePage";

const PERSON = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Cem Yıldız",
  url: "https://cemyildiz.net",
  email: "mailto:cemyildizcy@hotmail.com",
  affiliation: { "@type": "CollegeOrUniversity", name: "Eskişehir Osmangazi Üniversitesi" },
  sameAs: ["https://github.com/cemyildizcy", "https://www.linkedin.com/in/cemyildizcy/", "https://x.com/overfitcem"],
};

export default function Home() {
  const posts = getAllPosts().slice(0, 5).map((p) => ({ href: `/blog/${p.slug}`, title: p.title, date: p.date }));
  const updates = getPublications().slice(0, 5).map((e) => ({ href: `/updates/${e.id}`, title: e.title, date: e.date }));
  return (
    <>
      <HomePage posts={posts} updates={updates} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
    </>
  );
}
