export const fieldSequence = [
  "HOOD INSTALL",
  "DUCTWORK",
  "WRAP INSPECTION",
  "SECOND WRAP",
  "FIRE SUPPRESSION",
  "AIR BALANCE",
  "COMBINED SMOKE",
  "HOOD FINAL",
] as const

const contractModules = [
  "TrueMateLedger",
  "SharedExpense",
  "ChoreBounty",
  "WeeklySettlement",
] as const

export function FieldSequencePlate() {
  return (
    <figure className="border-y border-border bg-card/95 text-foreground">
      <div className="grid lg:grid-cols-[11rem_minmax(0,1fr)]">
        <header className="border-b border-border px-4 py-4 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <p className="font-mono text-[10px] font-bold tracking-[0.1em] text-foreground/62">
            FIELD PLATE / 01
          </p>
          <h3 className="mt-3 text-2xl leading-[0.98] tracking-[-0.035em]">
            Kitchen overhead sequence
          </h3>
          <p className="mt-4 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-foreground/62">
            REPRESENTATIVE COMMERCIAL TI / REDACTED
          </p>
        </header>

        <div className="min-w-0 px-4 py-6 sm:px-5 lg:px-7 lg:py-8">
          <blockquote className="source-crop mb-9 border-l-[3px] border-pink-700 py-1 pl-4 dark:border-pink-300">
            <p className="font-mono text-[9px] font-bold tracking-[0.1em] text-pink-700 dark:text-pink-300">RECONSTRUCTED FROM PRIVATE FIELD NOTES / TERMS GENERALIZED</p>
            <p className="mt-2 max-w-5xl font-mono text-[12px] leading-[1.7] text-foreground/72">
              Hood chain, in order: install → ductwork → light test / first wrap inspection → second wrap → fire suppression → air balance → combined smoke → final.
            </p>
            <p className="mt-3 inline bg-pink-700 px-1.5 py-1 font-mono text-[11px] leading-loose text-white dark:bg-pink-300 dark:text-slate-950">
              ALL KITCHEN OVERHEAD MUST FINISH BEFORE FLOOR WORK.
            </p>
          </blockquote>

          <ol className="relative grid gap-0 pl-8 before:absolute before:bottom-2 before:left-[5px] before:top-2 before:w-px before:bg-foreground/32 before:content-[''] lg:min-h-60 lg:grid-cols-8 lg:pl-0 lg:before:bottom-auto lg:before:left-0 lg:before:right-0 lg:before:top-1/2 lg:before:h-px lg:before:w-auto" aria-label="Commercial TI kitchen overhead sequence">
            {fieldSequence.map((step, index) => (
              <li key={step} className="relative min-w-0 pb-7 last:pb-0 lg:grid lg:min-h-60 lg:grid-rows-[1fr_auto_1fr] lg:pb-0">
                <div className={index % 2 === 0 ? "lg:row-start-1 lg:self-end lg:pb-4 lg:pr-3" : "lg:row-start-3 lg:pt-4 lg:pr-3"}>
                  <p className="font-mono text-[10px] font-bold tracking-[0.1em] text-foreground/52">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <p className="mt-1 text-[13px] font-semibold leading-snug tracking-[-0.01em] sm:text-[14px]">
                    {step}
                  </p>
                </div>
                <span className="absolute -left-8 top-1 h-3 w-3 border-2 border-pink-700 bg-card dark:border-pink-300 lg:static lg:row-start-2 lg:mt-0 lg:block" aria-hidden="true" />
              </li>
            ))}
          </ol>

          <section aria-labelledby="field-constraints-title" className="mt-7 grid border-t border-border lg:grid-cols-[11rem_minmax(0,1fr)]">
            <h4 id="field-constraints-title" className="px-0 py-4 font-mono text-[10px] font-bold tracking-[0.1em] text-foreground/62 lg:border-r lg:border-border lg:pr-4">
              CONSTRAINT NOTES
            </h4>
            <div className="grid border-t border-border lg:grid-cols-2 lg:border-t-0">
              <article className="py-4 lg:px-5">
                <p className="font-mono text-[10px] tracking-[0.08em] text-foreground/52">C-01 / ACCESS WINDOW</p>
                <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">
                  The flooring no-access window requires all kitchen overhead work to be complete before the floor sequence begins.
                </p>
              </article>
              <article className="border-t border-border py-4 lg:border-l lg:border-t-0 lg:px-5">
                <p className="font-mono text-[10px] tracking-[0.08em] text-foreground/52">C-02 / DUST CONFLICT</p>
                <p className="mt-2 text-[15px] leading-relaxed text-foreground/80">
                  Air-balance work and concrete polishing must be sequenced in separate weeks because dust conflicts with balancing.
                </p>
              </article>
            </div>
          </section>
        </div>
      </div>

      <figcaption className="border-t border-border px-4 py-4 font-mono text-[10px] leading-relaxed tracking-[0.055em] text-foreground/64 sm:px-5">
        RECONSTRUCTED FIELD SEQUENCE / IDENTIFIERS REMOVED / NO OUTCOME CLAIMED
      </figcaption>
    </figure>
  )
}

export function TechnicalArchitecturePlate() {
  return (
    <figure className="border-y border-border bg-card/95 text-foreground">
      <div className="grid lg:grid-cols-[11rem_minmax(0,1fr)]">
        <header className="border-b border-border px-4 py-4 lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
          <p className="font-mono text-[10px] font-bold tracking-[0.1em] text-foreground/62">
            SYSTEM PLATE / 02
          </p>
          <h3 className="mt-3 text-2xl leading-[0.98] tracking-[-0.035em]">
            TrueMate contract system
          </h3>
          <p className="mt-4 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-foreground/62">
            LOCAL SOURCE / DEPLOYMENT UNVERIFIED
          </p>
        </header>

        <div className="min-w-0 px-4 py-6 sm:px-5 lg:px-7 lg:py-8">
          <section aria-label="TrueMate contract dependency spine" className="mx-auto max-w-5xl">
            <div className="grid gap-0 lg:grid-cols-[1fr_5rem_1fr] lg:items-center">
              <div className="border-l-[3px] border-pink-700 pl-4 dark:border-pink-300">
                <p className="font-mono text-[10px] font-bold tracking-[0.1em] text-foreground/52">FOUNDATION</p>
                <h4 className="mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-2xl">HouseConstitution</h4>
              </div>
              <div className="flex h-10 items-center pl-[5px] lg:h-auto lg:pl-0" aria-hidden="true">
                <span className="h-full w-px bg-foreground/32 lg:h-px lg:w-full" />
              </div>
              <div className="border-l-[3px] border-cyan-700 pl-4 dark:border-cyan-300">
                <p className="font-mono text-[10px] font-bold tracking-[0.1em] text-foreground/52">TOKEN / REFERENCES FOUNDATION</p>
                <h4 className="mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-2xl">TrueMate</h4>
              </div>
            </div>

            <div className="flex h-12 items-center pl-[5px] lg:justify-center lg:pl-0" aria-hidden="true">
              <span className="h-full w-px bg-foreground/32" />
            </div>

            <p className="pb-4 font-mono text-[10px] font-bold tracking-[0.1em] text-foreground/58">
              SHARED DEPENDENCIES / HOUSECONSTITUTION + TRUEMATE
            </p>
            <div className="border-l border-foreground/32 pl-6 lg:border-l-0 lg:border-t lg:pl-0 lg:pt-0">
              <ol className="grid gap-6 lg:grid-cols-4 lg:gap-0">
                {contractModules.map((contract, index) => (
                  <li key={contract} className="relative lg:px-4 lg:pt-7">
                    <span className="absolute -left-[31px] top-1 h-3 w-3 border-2 border-emerald-700 bg-card dark:border-emerald-300 lg:left-1/2 lg:top-0 lg:-translate-x-1/2" aria-hidden="true" />
                    <span className="hidden lg:absolute lg:left-1/2 lg:top-0 lg:block lg:h-5 lg:w-px lg:-translate-y-full lg:bg-foreground/32" aria-hidden="true" />
                    <p className="font-mono text-[10px] tracking-[0.08em] text-foreground/52">
                      MODULE {String(index + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-2 break-words text-[16px] font-semibold leading-snug tracking-[-0.02em]">
                      {contract}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section aria-labelledby="test-evidence-title" className="source-loci mt-8 grid border-y border-border lg:grid-cols-[11rem_minmax(0,1fr)]">
            <div className="py-4 lg:border-r lg:border-border lg:pr-4">
              <h4 id="test-evidence-title" className="font-mono text-[10px] font-bold tracking-[0.1em] text-foreground/62">TEST EVIDENCE</h4>
              <p className="mt-2 font-mono text-[9px] leading-relaxed tracking-[0.06em] text-foreground/52">SELECTED TEST SOURCE / AUDITED JUL 10, 2026</p>
            </div>
            <div className="grid gap-2 border-t border-border py-4 lg:border-t-0 lg:px-5">
              <span className="font-mono text-[10px] text-cyan-700 dark:text-cyan-300">SharedExpense.t.sol</span>
              <code className="break-words font-mono text-[11px] leading-relaxed text-foreground/76">function testLargeExpenseWaitsForMajorityApprovalThenSettles() public</code>
            </div>
          </section>

          <div className="mt-8 border-y border-foreground/55 bg-foreground px-4 py-4 text-background">
            <p className="font-mono text-[11px] font-bold leading-relaxed tracking-[0.09em]">
              6 CONTRACTS / 5 TEST SUITES / 47 NAMED TEST FUNCTIONS
            </p>
          </div>
        </div>
      </div>

      <figcaption className="border-t border-border px-4 py-4 text-[14px] leading-relaxed text-foreground/74 sm:px-5">
        The July 10, 2026 repository audit recorded all 47 Foundry tests passing and a successful Next.js production build. The checked-in deployment records contained no live or testnet transaction receipt.
      </figcaption>
    </figure>
  )
}
