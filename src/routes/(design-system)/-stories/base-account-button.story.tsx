import { AccountButton } from "../../../libs/ui/components/base/account-button";
import { StoryBlock } from "../-components/story-block";
import type { Story } from "../../../libs/ui/types/story";

export const BaseAccountButtonStory: Story = () => (
  <div className="flex max-w-3xl flex-col gap-6">
    <StoryBlock title="Signed out">
      <div className="flex justify-end">
        <AccountButton />
      </div>
    </StoryBlock>
    <StoryBlock title="Signed in">
      <div className="flex justify-end pb-24">
        <AccountButton username="amelia" />
      </div>
    </StoryBlock>
    <StoryBlock title="Admin">
      <div className="flex justify-end pb-32">
        <AccountButton username="amelia" admin />
      </div>
    </StoryBlock>
  </div>
);

BaseAccountButtonStory.title = "Account button";
BaseAccountButtonStory.about = "Sign in, or the signed in user's menu.";
BaseAccountButtonStory.group = "Base";
BaseAccountButtonStory.snippet = `<AccountButton username="amelia" admin={true} />`;
