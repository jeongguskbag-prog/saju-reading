import { STORIES, KIND_LABEL, type StoryKind } from "@/lib/stories";

const KINDS: StoryKind[] = ["reason", "product", "curious"];

/** 첫 화면의 "둘러보기": 눌러서 짧게 읽는 이야기 카드를 종류별로 보여 준다. */
export default function StoryStrip() {
  return (
    <section className="lp-section st-strip" aria-labelledby="story-h">
      <div className="lp-inner">
        <h2 id="story-h">천기록 둘러보기</h2>
        <p className="lp-lead">궁금한 이야기를 눌러 보세요. 한 편에 1분이면 읽어요.</p>
        {KINDS.map((k) => (
          <div key={k} className="st-group">
            <h3>{KIND_LABEL[k]}</h3>
            <ul className="st-cards">
              {STORIES.filter((s) => s.kind === k).slice(0, 2).map((s) => (
                <li key={s.slug}>
                  <a href={`/story/${s.slug}`} className={`st-card ${k}`}>
                    <b>{s.title}</b>
                    <span>{s.hook}</span>
                    <em>이야기 보기</em>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="st-all"><a href="/story">이야기 전체 보기 ›</a></p>
      </div>
    </section>
  );
}
