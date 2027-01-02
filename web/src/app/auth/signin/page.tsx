import { StoryblokClient, ISbStoriesParams } from "@storyblok/react";
import { getStoryblokApi } from "@/lib/storyblok";
import SignInPanel from "@/components/SignInPanel";

export default async function SignInPage() {
  const { data } = await fetchData();
  const { headline } = data.story.content.body[0];

  // passing only part of the data  from Storyblock to the component
  return (
    <main>
      <SignInPanel title={headline} />
    </main>
  );
}

async function fetchData() {
  const sbParams: ISbStoriesParams = { version: "published" };

  const storyblokApi: StoryblokClient = getStoryblokApi()();
  return storyblokApi.get(`cdn/stories/sign-in`, sbParams);
}
