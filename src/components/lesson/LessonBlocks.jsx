import StaticBlock from "./StaticBlock";
import McqBlock from "./McqBlock";
import ClassifyBlock from "./ClassifyBlock";
import FillBlock from "./FillBlock";
import WritingBlock from "./WritingBlock";
import AudioBlock from "./AudioBlock";
import { VideoBlock, VideoLinkBlock } from "./VideoBlock";

export default function LessonBlocks({ blocks, sessionSlug, sectionKey }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "mcq":
            return <McqBlock key={index} block={block} sessionSlug={sessionSlug} sectionKey={sectionKey} />;
          case "classify":
            return (
              <ClassifyBlock key={index} block={block} sessionSlug={sessionSlug} sectionKey={sectionKey} />
            );
          case "fill":
            return <FillBlock key={index} block={block} sessionSlug={sessionSlug} sectionKey={sectionKey} />;
          case "open":
            return (
              <WritingBlock key={index} block={block} sessionSlug={sessionSlug} sectionKey={sectionKey} />
            );
          case "audio":
            return <AudioBlock key={index} block={block} sessionSlug={sessionSlug} sectionKey={sectionKey} />;
          case "video":
            return <VideoBlock key={index} videoId={block.videoId} />;
          case "videoLink":
            return <VideoLinkBlock key={index} videoId={block.videoId} intro={block.intro} />;
          default:
            return <StaticBlock key={index} block={block} />;
        }
      })}
    </div>
  );
}
