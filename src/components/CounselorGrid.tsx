import { COUNSELORS } from "@/lib/counselors";

/** AI 사주 상담사 고르기: 말투와 잘 보는 주제가 다른 상담사 여섯 명 */
export default function CounselorGrid() {
  return (
    <section className="card consult-hero">
      <h1>AI 사주 상담사를 골라 보세요</h1>
      <p className="muted">
        같은 명식 계산을 바탕으로, 말투와 잘 보는 주제가 다른 상담사가 답해 드립니다. 상담사는 모두 AI이며, 사진도 AI가 만든 가상 인물입니다.
      </p>
      <div className="cs-grid">
        {COUNSELORS.map((c) => (
          <a key={c.id} className="cs-card" href={`/consult?c=${c.id}`}>
            <img src={c.img} alt={`${c.name} 사진`} width={240} height={240} loading="lazy" />
            <div className="cs-body">
              <b>{c.name}</b>
              <span className="cs-title">{c.title}</span>
              <span className="cs-intro">{c.intro}</span>
              <span className="cs-tags">{c.tags.join(" ")}</span>
              <em>상담 시작하기 ›</em>
            </div>
          </a>
        ))}
      </div>
      <p className="muted small">카카오로 가입하면 무료 질문 3회를 드립니다. 이 상담은 질문권으로 이용하며, 답변은 AI가 작성한 참고 자료입니다.</p>
    </section>
  );
}
