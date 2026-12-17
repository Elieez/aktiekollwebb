export default function ShortExplainer() {
  return (
    <div className="panel px-5 py-5">
      <h2 className="text-[16px] font-semibold text-ink">Vad är blankning?</h2>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">
        Att blanka en aktie innebär att man lånar aktier och säljer dem i förhoppning om att kunna
        köpa tillbaka dem billigare senare. Den som blankar tjänar alltså på att kursen faller.
      </p>
      <p className="mt-3 text-[14px] leading-relaxed text-muted">
        Stora blankningspositioner kan visa att marknaden tror på sämre utveckling, medan
        insiderköp kan peka åt motsatt håll. Därför visar listan båda.
      </p>
      <dl className="mt-4 space-y-2 border-t border-border pt-4 text-[13px]">
        <div>
          <dt className="font-medium text-ink">30 dagar</dt>
          <dd className="text-muted">Ändring i procentenheter. Röd betyder ökad blankning.</dd>
        </div>
        <div>
          <dt className="font-medium text-ink">Insiders 90 d</dt>
          <dd className="text-muted">Antal insiderköp och -sälj i bolaget de senaste 90 dagarna.</dd>
        </div>
      </dl>
      <p className="mt-4 text-[13px] text-faint">
        Källa: Finansinspektionen. Positioner över 0,1 % ingår i summan, enskilda innehavare visas från 0,5 %.
      </p>
    </div>
  );
}
