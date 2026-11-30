import 'server-only'

export const reportDue = '2027-02-28'
export const reportTarget = '2027-02-12'
export const researchDate = 'November 30, 2026'

export const sources = {
  inbiz: { label: 'CAAKE filing in INBiz', url: 'https://inbiz.in.gov/user/business-entity-report/business-search?businessId=202502231867022' },
  ber: { label: 'Indiana Business Entity Report', url: 'https://inbiz.in.gov/business-filings/business-entityreport/' },
  conversion: { label: 'Indiana Code 23-0.6-4-6', url: 'https://law.justia.com/codes/indiana/title-23/article-0-6/chapter-4/section-23-0-6-4-6/' },
  llc: { label: 'IRS LLC classification and conversions', url: 'https://www.irs.gov/publications/p3402' },
  scorp: { label: 'IRS S corporation rules', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/s-corporations' },
  election: { label: 'IRS S-election acceptance notice', url: 'https://www.irs.gov/individuals/understanding-your-cp261-notice' },
  reelection: { label: 'Federal S-election termination rules', url: 'https://www.govinfo.gov/content/pkg/USCODE-2024-title26/html/USCODE-2024-title26-subtitleA-chap1-subchapS-partI-sec1362.htm' },
  ein: { label: 'IRS guidance on a new EIN', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/when-to-get-a-new-ein' },
  w9: { label: 'IRS Form W-9', url: 'https://www.irs.gov/forms-pubs/about-form-w-9' },
  creturn: { label: 'IRS Form 1120 instructions', url: 'https://www.irs.gov/instructions/i1120' },
  sreturn: { label: 'IRS Form 1120-S instructions', url: 'https://www.irs.gov/instructions/i1120s' },
  pay: { label: 'IRS S-corp reasonable compensation', url: 'https://www.irs.gov/businesses/small-businesses-self-employed/s-corporation-compensation-and-medical-insurance-issues' },
  state: { label: 'Indiana DOR forms and accounts', url: 'https://www.in.gov/dor/i-am-a/business-corp/business-faq/' },
  boi: { label: 'FinCEN BOI reporting', url: 'https://www.fincen.gov/boi' },
  iu: { label: 'BUY.IU and Jaggaer supplier support', url: 'https://procurement.iu.edu/sdm/index.html' },
  hhs: { label: 'HHS HIPAA cloud guidance', url: 'https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html' },
  naics: { label: 'Census 2022 NAICS manual', url: 'https://www.census.gov/naics/reference_files_tools/2022_NAICS_Manual.pdf' },
  paydex: { label: 'D&B PAYDEX definition', url: 'https://docs.dnb.com/solution/docusign/en-US/customer-support/faqs' },
  sbfe: { label: 'SBFE commercial credit reporting', url: 'https://www.sbfe.org/faqs' },
  sba: { label: 'SBA 7(a) program', url: 'https://www.sba.gov/loans/7a-loans/' },
  sop: { label: 'Current SBA lender policy', url: 'https://legacy.sba.gov/document/sop-50-10-lender-development-company-loan-programs' },
  ownership: { label: 'SBA ownership eligibility update', url: 'https://www.sba.gov/sba-newsroom/2026/03/09/sba-bans-foreign-nationals-accessing-sba-backed-loans/' },
  micro: { label: 'SBA Microloan program', url: 'https://www.sba.gov/loans/microloans/' },
  bankable: { label: 'Bankable Indiana', url: 'https://www.bankable.org/loans' },
  sbdc: { label: 'Northeast Indiana SBDC', url: 'https://www.isbdc.org/isbdc/locations/northeast-indiana-sbdc' },
  regcf: { label: 'SEC Regulation Crowdfunding', url: 'https://www.sec.gov/resources-small-businesses/exempt-offerings/regulation-crowdfunding' },
  formc: { label: 'SEC Form C and reporting guidance', url: 'https://www.sec.gov/resources-small-businesses/small-business-compliance-guides/regulation-crowdfunding-guidance-issuers' },
  regb: { label: 'SEC Rule 506(b)', url: 'https://www.sec.gov/resources-small-businesses/exempt-offerings/private-placements-rule-506b' },
  regc: { label: 'SEC Rule 506(c)', url: 'https://www.sec.gov/resources-small-businesses/exempt-offerings/general-solicitation-rule-506c' },
  regin: { label: 'Indiana Regulation D notices', url: 'https://securities.sos.in.gov/general-information/reg-d/' },
  regcfin: { label: 'Indiana crowdfunding rules', url: 'https://securities.sos.in.gov/general-information/crowdfunding/' },
  broker: { label: 'SEC broker-dealer guidance', url: 'https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks/broker-dealers' },
  loanstatements: { label: '18 U.S.C. § 1014', url: 'https://uscode.house.gov/us/usc/119-118/t18/s1014/' },
  transfers: { label: '11 U.S.C. § 548', url: 'https://uscode.house.gov/us/usc/119-120/t11/s548/' },
} satisfies Record<string, { label: string; url: string }>

type SourceKey = keyof typeof sources

type Task = {
  id: string
  title: string
  owner: string
  action: string
  evidence: string
  refs?: SourceKey[]
  requiresNote?: true
  targetDate?: string
}

type Phase = { id: string; title: string; timing: string; summary: string; tasks: Task[] }

export const phases: Phase[] = [
  {
    id: 'entity', title: 'Entity and tax review', timing: 'Start this week',
    summary: 'Keep operating through the Indiana LLC while your CPA and counsel reconcile the historical treatment and authority to sign.',
    tasks: [
      { id: 'conversion-packet', targetDate: '2026-12-02', title: 'Download the state conversion packet', owner: 'Founder', action: 'Pull the stamped formation document, both Articles of Conversion, any attached plans, the July governing-person change and the filing receipts. Compare file, effective and portal display dates. Confirm both directions from the stamped PDFs.', evidence: 'List the verified effective dates and secure folder reference.', refs: ['inbiz', 'conversion'] },
      { id: 'irs-records', targetDate: '2026-12-03', title: 'Gather IRS, state tax and accounting records', owner: 'Founder + bookkeeper', action: 'Collect EIN assignment or verification letters for all names and numbers used, Forms 2553 and 8832 if any, IRS acceptance or rejection notices including CP261, 2025 and any 2026 returns, extensions and transcripts, INTIME notices, payroll filings and period-end ledgers. Have your CPA help confirm IRS records if an acceptance letter is missing.', evidence: 'Record which notices and returns you found and what is missing.', refs: ['election', 'ein', 'state'] },
      { id: 'federal-tax', targetDate: '2026-12-04', title: 'Get a CPA review of elections, returns and deadlines', owner: 'CPA', action: 'Ask for a written period-by-period conclusion for 2025, pre-January conversion, the corporation interval and the post-April LLC. Confirm elections and effective dates, owners, any deemed incorporation or liquidation, asset and IP basis, shareholder impact, EIN and W-9 treatment, and all federal and Indiana returns or corrections. Verify whether an April short period triggered an already-passed filing deadline. Discuss Form 966 only if applicable, accounting cutoffs, payroll, INTIME and any tax reserves.', evidence: 'Enter a date and reference for the signed-off tax timeline and any outstanding deadlines.', refs: ['llc', 'creturn', 'sreturn', 'reelection', 'ein', 'state'], requiresNote: true },
      { id: 'governance', targetDate: '2026-12-07', title: 'Verify members, authority and partner arrangements', owner: 'Founder + business attorney', action: 'Compare the signed operating agreement, membership ledger, conversion consents, historical cap table or stock ledger, bylaws and board records. Confirm voting, banking and signatory authority. Manager listings establish management roles. Use the ownership documents to establish the members and percentages. Review any cross-border partner’s contracting entity, tax residency if relevant, equity versus service fees, IP, conflicts and cross-border reporting before changing ownership.', evidence: 'Record counsel’s dated confirmation and the governing document references.', refs: ['conversion', 'scorp', 'sop'], requiresNote: true },
      { id: 'account-alignment', targetDate: '2026-12-11', title: 'Reconcile company names and addresses across records', owner: 'Founder + CPA', action: 'Verify the real principal office, Indiana registered agent and address, mailing address, IRS and bank records, insurance, contracts, and BUY.IU/Jaggaer legal name, W-9 and remittance. Use the CPA-confirmed tax name and TIN on the W-9. Verify the IU supplier profile and active purchase orders in the procurement system before updating anything.', evidence: 'Record any authorized corrections and receipt references.', refs: ['ein', 'w9', 'iu', 'ber'] },
      { id: 'entity-report', targetDate: reportTarget, title: 'File the Indiana Business Entity Report', owner: 'Authorized signer', action: 'INBiz shows February 28, 2027 and years due 2027/2028. Target February 12. Confirm authorized signer, addresses and registered agent first. Indiana lists $32 online and $50 by paper for for-profit businesses. Verify at checkout and keep the accepted filing and receipt. It is a biennial state requirement.', evidence: 'Enter the acceptance date and filing receipt reference.', refs: ['inbiz', 'ber'], requiresNote: true },
    ],
  },
  {
    id: 'revenue', title: 'Revenue and lender records', timing: 'Days 8–30',
    summary: 'Show what CAAKE sold, what customers actually paid and how a new commitment would be repaid.',
    tasks: [
      { id: 'book-close', targetDate: '2026-12-18', title: 'Close the books and verify customer collections', owner: 'Bookkeeper', action: 'Reconcile bank and card statements to invoices, POs, contracts and deposits. Verify the Indiana University invoice and receipt in BUY.IU and the bank. Separately tag owner contributions, loans, reimbursements and interaccount transfers. Produce monthly P&L, balance sheet, accounts receivable aging and debt schedule, with 2025 and 2026 tax records available.', evidence: 'Record the last closed month and reconciliation location.', requiresNote: true },
      { id: 'reference-pilot', targetDate: '2026-12-30', title: 'Turn completed research automation into a repeatable paid pilot', owner: 'Founder', action: 'Choose one scoped academic or healthcare administrative workflow with human sign-off. Document sponsor, baseline time, acceptance criteria, milestone billing or a deposit if procurement permits, implementation cost and a support option. Use synthetic or approved data for demos. Get permission for customer names, logos, quotes and outcomes. If ePHI is in scope, confirm the BAA chain, client security review and access requirements before processing it.', evidence: 'Record signed scope, procurement contact or case-study permission status.', refs: ['iu', 'hhs'] },
      { id: 'credit-profile', title: 'Review business credit files for accuracy', owner: 'Founder', action: 'Check existing D&B and Experian business profiles, and Equifax as relevant. Correct inaccurate listings, match the actual entity and ask vendors or lenders which activity they report. Use legitimate accounts for operating needs and pay as agreed. PAYDEX 80 indicates prompt payment on D&B’s scale. Lenders choose their own underwriting and data providers. Pick NAICS from primary activity, such as 541511 for custom programming or 541512 for systems design when supported by the work.', evidence: 'Record report dates, corrections and the basis for the chosen code.', refs: ['paydex', 'sbfe', 'naics'] },
      { id: 'lender-package', targetDate: '2026-12-30', title: 'Assemble a lender-ready package', owner: 'Founder + CPA', action: 'Prepare a one-page request, detailed use of funds, real repayment source, 13-week cash flow and 12-month projection, accurate financials, required tax returns, statements, current ownership, contracts and the lender’s required documents. Reconcile cash and distinguish contracted, invoiced, collected and forecast dollars.', evidence: 'Record packet date, requested amount, use and repayment source.', refs: ['sbdc', 'sba'], requiresNote: true },
    ],
  },
  {
    id: 'funding', title: 'Choose financing', timing: 'Days 31–60',
    summary: 'Prioritize customer-funded delivery. Seek external capital only for a specific cost and after reviewing downside cash flow.',
    tasks: [
      { id: 'prequal', title: 'Discuss prequalification with an advisor and lender', owner: 'Founder', action: 'Start with Northeast Indiana SBDC and your existing business banker or credit union. Ask about time in operation after conversion, acceptable historical statements and returns, collateral, credit pulls, pricing, guarantees and owner eligibility. Bankable is an Indiana alternative. Current SBA ownership restrictions matter if any partner is actually an owner. Confirm under current program rules with the lender.', evidence: 'Record lender requirements, terms and review date before applying.', refs: ['sbdc', 'bankable', 'sop', 'ownership'] },
      { id: 'debt-decision', title: 'Decide whether the financing serves the business', owner: 'Authorized signer + CPA', action: 'Compare customer milestones, an operating line or microloan, and a term loan. Compare total cost, monthly payments, fees, personal guarantee, UCC or collateral reach, covenants and prepayment. A loan guarantee protects the lender. Get a downside repayment review and verify any guarantee in writing before signing.', evidence: 'Record the chosen path, signed-off cash forecast and approved terms, or the decision to defer.', refs: ['sba', 'micro', 'bankable'], requiresNote: true },
    ],
  },
  {
    id: 'equity', title: 'Evaluate equity and structure', timing: 'Days 61–90, if needed',
    summary: 'Use this track when a defined product milestone needs outside equity and the ownership records support it.',
    tasks: [
      { id: 'equity-fit', title: 'Make the LLC, S-tax or C-corp decision on evidence', owner: 'Founder + CPA + attorney', action: 'Compare the current LLC, an LLC with S treatment if eligible, and a C corporation for a specific investor or financing need. Model entity and owner tax, payroll, accumulated assets, control and dilution. Check the 60-month classification election rule and the separate five-tax-year S re-election rule if a prior election and termination bring them into play. Resolve the 2026 timeline before any new conversion or election.', evidence: 'Record the dated decision and professional rationale.', refs: ['llc', 'scorp', 'pay', 'reelection'], requiresNote: true },
      { id: 'securities', title: 'Choose an offering path with securities counsel', owner: 'Securities counsel', action: 'Before offering or advertising anything, confirm issuer eligibility and ownership, decide on registration or an exemption, document approvals, cap table, dilution and disclosures, and check federal and state filings and deadlines. Validate any intermediary’s registration and transaction-based fees. A private placement memorandum or a transfer agent alone does not authorize an offering.', evidence: 'Record written approval, exemption, solicitation rules and filing owner, or defer.', refs: ['regcf', 'formc', 'regb', 'regc', 'regin', 'regcfin', 'broker'], requiresNote: true },
    ],
  },
]

export const allTasks = phases.flatMap((phase) => phase.tasks)

export const timeline = [
  { event: 'Articles of Organization', effective: '2025-02-22', filed: '2025-02-24', ref: '10717118' },
  { event: 'Governing person change', effective: '2025-03-24', filed: '2025-03-25', ref: '10762102' },
  { event: 'Conversion to CAAKE, Inc.', effective: '2026-01-29', filed: '2026-02-02', ref: '11188724' },
  { event: 'Conversion back to CAAKE LLC', effective: '2026-04-12', filed: '2026-04-14', ref: '11305277' },
  { event: 'Governing person change', effective: '2026-07-23', filed: '2026-07-24', ref: '11442616' },
]

export const structureOptions: { title: string; description: string; refs: SourceKey[] }[] = [
  { title: 'Indiana LLC with default federal treatment', description: 'One member generally means disregarded for income tax, and two or more generally means partnership, absent an applicable election. Common federal filings include the owner’s return, Form 1065 for a partnership, Form 1120-S for an effective S election and Form 1120 for C treatment. FinCEN currently exempts U.S.-created entities from federal BOI reporting. Bank ownership checks still apply.', refs: ['llc', 'boi'] },
  { title: 'S corporation tax treatment', description: 'An eligible entity can elect with Form 2553. S status generally passes income through and comes with shareholder eligibility, a one-class-of-stock rule and reasonable compensation for working shareholder-employees. Nonresident aliens cannot be shareholders. Confirm eligibility and payroll economics before considering it.', refs: ['scorp', 'pay', 'election'] },
  { title: 'C corporation tax treatment', description: 'A corporation generally pays its own income tax, with possible shareholder-level tax on dividends or liquidation. Consider converting only when a concrete investor or product financing case justifies the tax, governance and dilution costs. The corporate interval alone does not establish which federal return CAAKE owed.', refs: ['creturn', 'llc', 'scorp'] },
]

export const fundingPaths: { title: string; description: string; refs?: SourceKey[] }[] = [
  { title: 'Customer-funded pilots', description: 'First choice for delivery costs. Ask for a paid discovery phase or procurement-approved milestones, then offer recurring managed support. Log approved scopes, purchase orders and actual collections.', refs: ['iu'] },
  { title: 'Bank line or Indiana microlender', description: 'For a timing gap on real contracts or a modest approved use. SBA microloans can reach $50,000 through intermediaries. Ask lenders about costs, guarantees and collateral. Compare conventional CDFI products, including applicable Bankable options.', refs: ['micro', 'bankable'] },
  { title: 'SBA 7(a) or a conventional term loan', description: 'Consider for a larger, specific need with demonstrated repayment capacity. Confirm history requirements and current ownership eligibility with a participating lender. Compare the actual term sheet and guarantees.', refs: ['sba', 'sop', 'ownership'] },
  { title: 'Regulation Crowdfunding', description: 'An eligible issuer may raise up to $5 million in 12 months through one SEC-registered intermediary, with Form C, financial disclosures and applicable continuing reports. Review state obligations, platform costs and audience. The cap is a legal limit.', refs: ['regcf', 'formc', 'regcfin'] },
  { title: 'Private equity under Regulation D', description: 'Rule 506(b) bars general solicitation. Rule 506(c) allows broad solicitation with accredited purchasers and reasonable verification. Form D is generally due 15 days after the first sale. Check Indiana and other applicable state notices. Reserve fund management and public-market options for a separate counsel-led project.', refs: ['regb', 'regc', 'regin', 'broker'] },
]

export const transcriptNotes: { time: string; title: string; takeaway: string; refs: SourceKey[] }[] = [
  { time: '05:16–12:57', title: 'Corporate kit and financing', takeaway: 'A corporation’s authorized shares and printed certificates do not establish value or cash. Issued equity can dilute owners. Ordinary tax, lending and securities laws apply. LLCs can pursue loans and may offer membership interests with appropriate legal review.', refs: ['llc', 'sba', 'regcf'] },
  { time: '13:01–31:42', title: 'Company identity and credit reports', takeaway: 'Use a real address, reachable contact information, a registered agent, verified authority and accurate reporting. Ask your lender which operating addresses and phone arrangements it accepts. Office leases and personal guarantees depend on the lender and use case. PAYDEX is a D&B score and SBFE aggregates member lender data.', refs: ['ber', 'paydex', 'sbfe', 'sba'] },
  { time: '31:46–41:45', title: 'Industry codes, cards and taxes', takeaway: 'Choose an industry code from the work CAAKE actually does. Open credit only for a business need and compare repayment and inquiry terms. Report actual income and legitimate expenses with your CPA.', refs: ['naics', 'creturn', 'loanstatements'] },
  { time: '42:01–1:06:16', title: 'Shelf companies, purchased debt and moving money', takeaway: 'Use CAAKE’s real operating history, documented revenue and defensible asset values. Treat transfers between CAAKE accounts as transfers. Have counsel review any distressed-asset or related-party deal, especially if creditors or liens are involved. False statements or deliberate overvaluation on covered loan applications can create criminal exposure.', refs: ['loanstatements', 'transfers'] },
  { time: '1:06:24–1:18:26', title: 'Crowdfunding and larger raises', takeaway: 'Determine a specific capital need and the lawful offering route before outreach. Use the applicable intermediary, disclosures and filings. Have securities counsel assess solicitation, investor rights and broker registration before engaging a finder or accepting money.', refs: ['regcf', 'regb', 'regc', 'broker'] },
]
