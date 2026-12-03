import { InferGetStaticPropsType } from "next";
import { Layout } from "../components/layout";
import { Content } from "../components/posts/content";
import type { MediaCard } from "../components/posts/content";
import { Container } from "../components/utilities/container";
import { Section } from "../components/utilities/section";
import { client } from "../tina/__generated__/client";

export default function ContentPage({ mediaCards }: InferGetStaticPropsType<typeof getStaticProps>) {
  return (
    <Layout>
      <Section>
        <Container size="small" width="medium" className="w-full sm:py-16">
          <Content data={mediaCards} />
        </Container>
      </Section>
    </Layout>
  );
}

export const getStaticProps = async () => ({
  props: { mediaCards: await getMediaCards() },
});

async function getMediaCards(): Promise<MediaCard[]> {
  const cards: MediaCard[] = [];
  let after: string | undefined;

  do {
    const result = await client.queries.mediaCardsQuery({ after });
    const { edges, pageInfo } = result.data.mediaCardConnection;
    cards.push(...(edges || []).flatMap((edge) => edge?.node ? [edge.node] : []));
    after = pageInfo.hasNextPage ? pageInfo.endCursor : undefined;
  } while (after);

  const publicationTime = (date?: string | null) => {
    const time = Date.parse(date || "");
    return Number.isFinite(time) ? time : -Infinity;
  };

  return cards.sort((a, b) =>
    publicationTime(b.date) - publicationTime(a.date) ||
    a.order - b.order || a.id.localeCompare(b.id)
  );
}
