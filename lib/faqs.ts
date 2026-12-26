import type { FaqItem } from "./site-config";
import type { IndustryItem, Product, SiteCategory } from "./types";

export const HOME_FAQS: FaqItem[] = [
  {
    question: "How does WirePump handle pricing and orders?",
    answer:
      "WirePump operates strictly as a quotation-based B2B supplier. We do not sell through online checkout or publish fixed prices. Click any Request a Quote button to email sales@wirepump.com or submit our structured RFQ form to receive availability, condition, documentation, and pricing in writing. General, non-RFQ questions can be sent to contactus@wirepump.com.",
  },
  {
    question: "What types of aviation and turbine parts can I request?",
    answer:
      "Our catalog covers aircraft spare parts, industrial and aero-derivative turbine components, instrumentation and monitoring, valves and actuators, automation controls, electrical and motors, rotating equipment, seals and filters, and aviation test equipment.",
  },
  {
    question: "Which details help WirePump quote a part number faster?",
    answer:
      "Include the exact part number or NSN/CAGE reference, equipment model, required quantity, mandatory release documentation, and delivery destination.",
  },
  {
    question: "Does WirePump support urgent AOG or forced-outage inquiries?",
    answer:
      "Yes. For urgent aircraft-on-ground or power-plant forced outage requirements, email sales@wirepump.com with AOG or URGENT in the subject line or call +1 713-766-0381 for direct sales desk assistance.",
  },
  {
    question: "Where is WirePump located and do you ship internationally?",
    answer:
      "WirePump coordinates sales and global sourcing from 12436 FM 1960 Rd W Unit #1480, Houston, TX 77065, USA. We coordinate domestic and international export shipments subject to destination regulations and confirmed quote terms. You can also reach our general desk at contactus@wirepump.com.",
  },
];

export const ABOUT_FAQS: FaqItem[] = [
  {
    question: "Who are WirePump's primary B2B customers?",
    answer:
      "We serve commercial and regional aviation MRO teams, helicopter and rotorcraft operators, business and general aviation, power generation operators, oil and gas facilities, marine and offshore teams, industrial mechanical drive manufacturers, and government and defense procurement offices seeking reliable spare parts sourcing.",
  },
  {
    question: "Are WirePump and its OEM brand listings affiliated as an authorized distributor?",
    answer:
      "OEM and manufacturer names are referenced strictly for part identification and buyer compatibility searches. WirePump operates as an independent quotation-based B2B sourcing partner; specific supply channel details are confirmed in each written quote.",
  },
  {
    question: "Why does WirePump operate without fixed online pricing?",
    answer:
      "Aviation and gas turbine component pricing fluctuates based on condition, documentation scope, traceability, lead time, and global market availability. Written RFQs ensure every buyer receives accurate, current terms tailored to their exact specification.",
  },
  {
    question: "Can buyers consolidate multi-line BOM lists with WirePump?",
    answer:
      "Yes. Procurement teams can submit multi-line lists by email to sales@wirepump.com so our sourcing team can evaluate availability across categories under one coordinated quotation.",
  },
  {
    question: "How do I reach the WirePump team directly?",
    answer:
      "Call +1 713-766-0381 or email sales@wirepump.com for quotes and technical sourcing requests. For general company or non-RFQ correspondence, email contactus@wirepump.com during Houston business hours (Monday–Friday, 8:00 AM–6:00 PM CST).",
  },
  {
    question: "Which regions and destinations does WirePump support?",
    answer:
      "Our Houston, Texas desk coordinates domestic U.S. shipments and international export deliveries. Destination regulations, documentation needs, and freight terms are reviewed during quotation and confirmed in writing before dispatch.",
  },
  {
    question: "How does WirePump approach legacy or obsolete part numbers?",
    answer:
      "Share the original part number, any superseded references, equipment model and serial number, and photos of nameplate markings if available. Our sourcing desk researches current equivalents and confirms any proposed alternate in writing before you order.",
  },
];

export const CATEGORIES_FAQS: FaqItem[] = [
  {
    question: "How are spare parts organized inside WirePump categories?",
    answer:
      "Parts are organized into 146 sourcing categories across 13 platform groups — covering turbine parts, aircraft spare parts, instrumentation, valves and actuators, mechanical power transmission, electrical and motors, automation controls, seals and filters, and aviation test equipment. Brand references add another layer with 703 brands grouped into 7 brand families, while FSG/FSC codes support federal catalog orientation.",
  },
  {
    question: "Can I filter catalog parts by both category and brand?",
    answer:
      "Yes. Navigate to the Products catalog to filter dynamically by product category, OEM manufacturer reference, and keyword or part number search. Category pages keep the category filter locked while still allowing brand and keyword filtering.",
  },
  {
    question: "What if the category I need is not listed on the overview page?",
    answer:
      "Send your part number, drawing reference, or equipment description directly to sales@wirepump.com. Our sourcing desk handles cross-category aviation and industrial turbine inquiries beyond the 146 category pages.",
  },
  {
    question: "Are product photos shown inside every category?",
    answer:
      "Each product category features a dedicated visual image for quick orientation, while individual part records use clean technical icons to keep large catalogs fast, consistent, and easy to scan on any device.",
  },
  {
    question: "How do I request a quote for multiple items in a category?",
    answer:
      "Use the Request a Quote popup on any category or product card to open Gmail, Outlook, Yahoo Mail, or your default mail client pre-addressed to sales@wirepump.com with your category context included. For long lists, include one part number per line with quantity, condition, and target date.",
  },
  {
    question: "What does the FSG / FSC reference table mean?",
    answer:
      "Federal Supply Group (FSG) and Federal Supply Classification (FSC) codes group similar commodity types under the federal catalog system. Buyers referencing NSNs or government solicitations use these codes to locate comparable component families quickly.",
  },
  {
    question: "Do categories include both factory-new and overhauled options?",
    answer:
      "Where available, buyers can request factory-new, new-surplus, overhauled, repaired, or serviceable options. Any condition requirements should be stated in your RFQ so our desk can quote the most suitable supply option with clear documentation.",
  },
];

export const PRODUCTS_FAQS: FaqItem[] = [
  {
    question: "How do I search by part number, NSN, or CAGE code?",
    answer:
      "Enter any part number, partial keyword, NSN, or CAGE reference in the catalog search bar. Results update instantly across the indexed catalog shards and can be narrowed further by category and brand.",
  },
  {
    question: "Why are prices and live stock quantities not displayed on product cards?",
    answer:
      "Because condition, release paperwork, and market availability vary per unit, all pricing, stock status, and lead times are confirmed through a formal written quote from sales@wirepump.com.",
  },
  {
    question: "Can I request an alternate or superseded part number?",
    answer:
      "Yes. Mention both the legacy and superseded part numbers in your RFQ message so our team can verify interchangeability options for your specific equipment configuration.",
  },
  {
    question: "How do technical specifications on product pages get verified?",
    answer:
      "Catalog records provide reference orientation only. Exact material ratings, dimensional tolerances, operating temperatures, and certification scope are verified against OEM documentation during quotation.",
  },
  {
    question: "Is there a minimum order quantity for B2B inquiries?",
    answer:
      "Minimum order quantities depend on the specific part number and manufacturer packaging. Specify your required quantity in your RFQ and we will confirm availability and pack size in our reply.",
  },
  {
    question: "What do MPN, NSN, CAGE, and FSG / FSC mean on a product record?",
    answer:
      "MPN is the manufacturer part number, including dash numbers or modification suffixes. NSN is the National Stock Number used for standardized items. CAGE identifies the manufacturer or supplier entity, while FSG and FSC classify the commodity family. Together they help confirm you are quoting the exact item required.",
  },
  {
    question: "Can I submit several part numbers at once?",
    answer:
      "Yes. Use the Request a Quote form message field for a short list, or email a spreadsheet or BOM list directly to sales@wirepump.com. Include quantity, acceptable condition, and target delivery date for each line so the desk can respond in one coordinated quote.",
  },
];

export const BRANDS_FAQS: FaqItem[] = [
  {
    question: "Which turbine and aviation brands are supported for RFQ sourcing?",
    answer:
      "WirePump references 703 brands organized into seven brand groups: Turbines & Power Generation (GE, Pratt & Whitney, Siemens), Aircraft Parts (Kapco Valtec, Sullins, Textron), Rotating Equipment (Flender, Milton Roy, Atlas Copco), Instrumentation & Monitoring (Honeywell, AMETEK, Bently Nevada), Automation & Controls (ABB, Woodward, Allen-Bradley), Valves & Flow Control (Swagelok, Metso), and Electrical & Motors (Chint, Baldor).",
  },
  {
    question: "Does listing a brand imply WirePump is an OEM-authorized dealer?",
    answer:
      "No. All brand names and trademarks belong to their respective owners and are used purely for part-number identification and buyer search convenience.",
  },
  {
    question: "How do I view all catalog items referencing a specific brand?",
    answer:
      "Click any brand card on the Brands directory to jump directly into the Products catalog pre-filtered to that manufacturer. You can then add keyword, NSN, or category filters to narrow the view.",
  },
  {
    question: "Can I submit an RFQ for a brand not shown on this directory?",
    answer:
      "Yes. Email sales@wirepump.com with the manufacturer name and part number; our sourcing network handles specialized and legacy aerospace and energy brands.",
  },
  {
    question: "What documentation is confirmed for OEM-referenced parts?",
    answer:
      "State your required release paperwork or Certificate of Conformance inside your RFQ. WirePump confirms exact documentation available for the quoted unit before you issue a purchase order.",
  },
  {
    question: "Do you support legacy turbine frames and discontinued electronics?",
    answer:
      "Yes. Legacy platforms are a common sourcing request. Provide the turbine frame or aero-derivative model, unit serial number where applicable, original part number, and any drawing or nameplate references so we can research available supply options.",
  },
  {
    question: "Can I combine multiple brands in a single RFQ?",
    answer:
      "Yes. Multi-brand BOMs are welcome. Group line items by system or brand and send the complete list to sales@wirepump.com so the desk can coordinate availability, documentation, and freight under one quotation.",
  },
];

export const INDUSTRIES_FAQS: FaqItem[] = [
  {
    question: "Which industries does WirePump primarily supply?",
    answer:
      "WirePump serves eight sectors: Power Generation; Oil & Gas; Marine & Offshore; Commercial Aviation & MRO; Helicopter & Rotorcraft; Business & General Aviation; Government & Defense Supply; and Industrial & Mechanical Drive.",
  },
  {
    question: "How do RFQ requirements differ between aviation and industrial power plants?",
    answer:
      "Aviation inquiries frequently require specific authorized release certificates and tail/engine serial references, while industrial turbine RFQs emphasize frame model, outage stage, and site delivery windows. Both are captured in our written quote workflow.",
  },
  {
    question: "Do you support scheduled turbine maintenance outages?",
    answer:
      "Yes. Early-stage outage BOM submissions allow our team to coordinate long-lead hot gas path parts alongside sensors, seals, valves, and electrical components.",
  },
  {
    question: "Can oil and gas buyers request hazardous-area instrumentation?",
    answer:
      "Yes. Include required hazardous-location ratings or ATEX/Class-Div requirements in your RFQ so we can confirm specifications prior to quoting.",
  },
  {
    question: "How are export shipments coordinated for offshore or international sites?",
    answer:
      "We coordinate export packing, commercial invoices, and freight-forwarder handoff from Houston, Texas. Incoterms and shipping timelines are stated clearly on each quotation.",
  },
  {
    question: "Do you support government and defense NSN-referenced procurement?",
    answer:
      "Yes. Buyers can submit NSN, CAGE, part number, and FSC references with their required quantity and documentation scope. Available condition and supporting paperwork are confirmed transparently in each written quotation.",
  },
  {
    question: "What information speeds up a sector-specific quotation?",
    answer:
      "Share the equipment or turbine model, unit serial number where relevant, exact part numbers, quantities, acceptable condition, documentation requirements, and delivery site or port. For outage work, include target on-site dates so lead times can be assessed against your schedule.",
  },
];

export const QUALITY_FAQS: FaqItem[] = [
  {
    question: "How does WirePump approach quality and documentation?",
    answer:
      "Every quotation confirms part number, condition definition, and available documentation scope prior to order placement. Buyers should specify mandatory quality requirements inside their initial RFQ.",
  },
  {
    question: "Are fabricated certifications ever assumed on catalog listings?",
    answer:
      "No. WirePump does not publish unverified certification claims or assumed release statuses on catalog records. Applicable documentation is confirmed per specific part number at the time of quote.",
  },
  {
    question: "What condition categories should I request in my RFQ?",
    answer:
      "Common buyer requests include factory new, new surplus, overhauled, repaired, or serviceable condition. Indicate whether alternate conditions are acceptable to broaden sourcing options.",
  },
  {
    question: "What is the difference between Factory New and New Surplus?",
    answer:
      "Factory New generally refers to current production supplied in original manufacturer packaging with standard production documentation. New Surplus typically describes unused items produced earlier that may carry older packaging or shelf-life considerations. The precise condition statement for any quoted unit is written on your quotation.",
  },
  {
    question: "Which documentation types can buyers request?",
    answer:
      "Common requests include a Certificate of Conformance, authorized release certificates where applicable, overhaul or test reports, traceability records, certificates of origin, and shelf-life or preservation information. Availability varies by part and supply channel and is confirmed in writing before order placement.",
  },
  {
    question: "How are parts inspected and packaged before dispatch?",
    answer:
      "Standard dispatch workflow includes part-number verification against the purchase order, visual condition check, port capping or ESD protection as applicable, and protective industrial packaging suitable for domestic or export transit.",
  },
  {
    question: "What should I do if my quality system requires specific traceability?",
    answer:
      "State back-to-birth, heat-lot, shelf-life, or test-report requirements explicitly inside your RFQ email or form so we quote only compliant supply options.",
  },
  {
    question: "How does WirePump reduce counterfeit and unverified-part risk?",
    answer:
      "We verify part numbers and documentation scope before quoting, avoid publishing unverified certification claims, and confirm exact condition and paperwork in writing. Buyers are encouraged to specify required traceability so only matching supply options are proposed.",
  },
];

export const CONTACT_FAQS: FaqItem[] = [
  {
    question: "What is WirePump's official sales email address?",
    answer:
      "Send RFQs, part inquiries, and technical sourcing correspondence to sales@wirepump.com.",
  },
  {
    question: "Is there a general contact email for non-RFQ questions?",
    answer:
      "Yes. For general company, administrative, or non-quotation inquiries, email contactus@wirepump.com. Our team will route your message to the right desk.",
  },
  {
    question: "What is WirePump's business phone number?",
    answer:
      "You can reach our Houston sales desk at +1 713-766-0381 during standard business hours (Monday–Friday, 8:00 AM–6:00 PM CST).",
  },
  {
    question: "What is the physical mailing address for WirePump?",
    answer:
      "Our Houston address is 12436 FM 1960 Rd W Unit #1480, Houston, TX 77065, USA.",
  },
  {
    question: "Can I contact sales directly through Gmail, Outlook, or Yahoo Mail?",
    answer:
      "Yes. Clicking any Quote button opens a compact mail selector with one-click copy for sales@wirepump.com plus direct links for Gmail, Outlook, Yahoo Mail, and your default email app.",
  },
  {
    question: "Does the Contact form require file attachments?",
    answer:
      "No. Our online Contact and Request a Quote forms keep submission fast without file uploads; if you need to share a spreadsheet or drawing, email it directly to sales@wirepump.com.",
  },
  {
    question: "When should I expect a reply to my message?",
    answer:
      "Messages received during Houston business hours are typically reviewed the same business day. RFQ response time depends on part complexity and supply verification, and urgent AOG or forced-outage requests are prioritized when clearly flagged.",
  },
];

export const RFQ_FAQS: FaqItem[] = [
  {
    question: "Is there any obligation when submitting a Request a Quote form?",
    answer:
      "No. Submitting an RFQ simply initiates a commercial and technical review so our sales desk can respond with availability, condition, documentation, and pricing.",
  },
  {
    question: "Why is there no file upload field on the RFQ form?",
    answer:
      "To keep web inquiries streamlined and secure, file uploads are disabled on the web form. Enter part numbers directly in the form, or send BOM spreadsheets to sales@wirepump.com.",
  },
  {
    question: "How quickly should I expect a quotation response?",
    answer:
      "Response time depends on part complexity and sourcing channel verification. Urgent AOG inquiries are prioritized when flagged in the message and followed up by phone.",
  },
  {
    question: "Can I request quotes for multiple part numbers in one message?",
    answer:
      "Yes. List each part number, description, and required quantity inside the message field, or email a structured list to sales@wirepump.com.",
  },
  {
    question: "What details are included in a WirePump written quote?",
    answer:
      "Written quotations confirm the quoted part number, condition, available documentation, quantity, lead time estimate, and applicable commercial terms.",
  },
  {
    question: "Can I request a specific condition or documentation package?",
    answer:
      "Yes. Describe the condition you require in the message field and include any required release paperwork, test reports, or traceability. If a requested option is unavailable, the desk can advise which documented alternatives are available.",
  },
  {
    question: "What if I only have a photo of a data plate or a partial part number?",
    answer:
      "Submit the partial reference along with the equipment model, serial number, and any legible nameplate photos by email to sales@wirepump.com. Our desk will review what additional identification is needed before confirming a quotation.",
  },
];

export const BLOG_FAQS: FaqItem[] = [
  {
    question: "Who writes the procurement guides in WirePump Blog?",
    answer:
      "Our technical guides are written for B2B aviation and industrial turbine buyers, drawing on standard RFQ, documentation, fluid-system, and interconnect sourcing workflows.",
  },
  {
    question: "Can I link directly to a category discussed in an article?",
    answer:
      "Yes. Each article includes related category links so engineering and procurement teams can move directly from reading a technical guide to browsing relevant parts.",
  },
  {
    question: "Do these articles replace OEM maintenance manuals?",
    answer:
      "No. WirePump articles provide general procurement and RFQ guidance only. Always confirm installation, interchangeability, and maintenance specs against official OEM manuals and engineering approvals.",
  },
  {
    question: "Can I suggest a future sourcing guide topic?",
    answer:
      "Yes. Email sales@wirepump.com or contactus@wirepump.com with topics relevant to your fleet, turbine platform, or fluid-system maintenance challenges.",
  },
  {
    question: "How do I request pricing for parts referenced in a guide?",
    answer:
      "Click the Request a Quote button at the top or bottom of any article to email sales@wirepump.com or submit our structured RFQ form.",
  },
  {
    question: "How often are the guides reviewed?",
    answer:
      "Each guide carries a published date and a last-updated date in its header. We refresh articles when sourcing workflows, documentation expectations, or RFQ best practices change.",
  },
];

export const GENERAL_FAQS: FaqItem[] = HOME_FAQS;

export function getCategoryFaqs(category: SiteCategory): FaqItem[] {
  return [
    {
      question: `How do I request a quote for ${category.name}?`,
      answer: `Click Request a Quote on any item inside ${category.name} to email sales@wirepump.com with the exact part number, quantity, and equipment model. Our team confirms availability, condition, and documentation in writing.`,
    },
    {
      question: `Are fixed prices shown for ${category.name}?`,
      answer: `No. Items in ${category.name} are supplied strictly on a quotation basis because pricing depends on condition, traceability documentation, lead time, and current market sourcing.`,
    },
    {
      question: `Can I filter ${category.name} by manufacturer brand?`,
      answer: `Yes. Open the full Products catalog with the ${category.name} filter active and combine it with our brand selector or part-number search.`,
    },
    {
      question: `What documentation should I request with ${category.name}?`,
      answer: `Specify whether you require a Certificate of Conformance, authorized release certificate, pressure/test reports, or traceability records when submitting your RFQ.`,
    },
    {
      question: `Does WirePump ship ${category.name} outside the United States?`,
      answer: `Yes. We coordinate domestic and international export shipments from Houston, Texas, subject to compliance review and agreed Incoterms on the quotation.`,
    },
    {
      question: `What information helps WirePump quote ${category.name} faster?`,
      answer: `Include exact part numbers with dash revisions, equipment or turbine model, required quantity, acceptable condition, mandatory documentation, delivery destination, and target need-by date. For multi-line lists, one part number per line speeds up review.`,
    },
    {
      question: `What if the specific part I need is not shown under ${category.name}?`,
      answer: `Our catalog is a reference view, not a live stock list. Send the part number, NSN/CAGE reference, or a description with equipment details to sales@wirepump.com so the sourcing desk can research availability beyond the displayed records.`,
    },
  ];
}

export function getProductFaqs(product: Product): FaqItem[] {
  return [
    {
      question: `How do I request a quote for part number ${product.partNumber}?`,
      answer: `Click the Request a Quote button on this page to copy sales@wirepump.com or launch Gmail, Outlook, Yahoo Mail, or your default mail client pre-filled with ${product.partNumber} (${product.displayTitle}).`,
    },
    {
      question: `Is ${product.partNumber} currently in stock and priced online?`,
      answer: `WirePump does not display fixed online prices or live stock counts. Current availability, condition, lead time, and unit pricing for ${product.partNumber} are confirmed by written quote.`,
    },
    {
      question: `What technical information should I verify before ordering ${product.partNumber}?`,
      answer: `Confirm the exact dash revision, equipment serial applicability, drawing reference, and acceptable condition against your official OEM illustrated parts catalogue.`,
    },
    {
      question: `Are cross-references for ${product.partNumber} guaranteed interchangeable?`,
      answer: `No. Any listed cross-reference is provided strictly for research orientation. Verify one-way or two-way interchangeability with OEM data or engineering approval prior to installation.`,
    },
    {
      question: `What paperwork can be requested for ${product.partNumber}?`,
      answer: `Include your required release documentation or Certificate of Conformance in your RFQ message; WirePump will confirm available documentation before order placement.`,
    },
    {
      question: `Can I ask for a superseded or alternate part number for ${product.partNumber}?`,
      answer: `Yes. Share any superseded numbers, alternate dash revisions, and the equipment model or serial number. Our sourcing desk will review options and confirm any proposed alternate in writing before you order.`,
    },
    {
      question: `How is ${product.partNumber} packed and shipped?`,
      answer: `Quoted items are checked against the purchase order and packed for industrial transit with port caps, ESD protection, or moisture barriers where applicable. Domestic and export shipping terms are stated on your written quotation.`,
    },
  ];
}

export function getIndustryFaqs(industry: IndustryItem): FaqItem[] {
  return [
    {
      question: `How does WirePump support ${industry.name} procurement teams?`,
      answer: `We provide quotation-based sourcing for ${industry.name.toLowerCase()} buyers, verifying part numbers, acceptable condition, and documentation scope prior to issuing a formal written quote.`,
    },
    {
      question: `What spare part groups are commonly requested for ${industry.name}?`,
      answer: `Common requests include ${industry.keyParts.join(", ")}, along with related instrumentation, seals, and rotating components.`,
    },
    {
      question: `Can ${industry.name} buyers submit multi-line BOM lists?`,
      answer: `Yes. Send consolidated requirement lists to sales@wirepump.com so our sourcing team can evaluate lead times and freight consolidation under one quotation.`,
    },
    {
      question: `Does WirePump handle urgent shutdown or outage requests for ${industry.name}?`,
      answer: `Yes. Flag urgent messages in the email subject line and call +1 713-766-0381 to coordinate directly with our Houston sales desk.`,
    },
    {
      question: `How do I get started with an RFQ for ${industry.name}?`,
      answer: `Click any Request a Quote button on this page to email sales@wirepump.com or use the structured RFQ form with your part number, equipment reference, and destination.`,
    },
    {
      question: `What documentation matters most for ${industry.name} buyers?`,
      answer: `Requirements vary by operator and quality system. Common requests include a Certificate of Conformance, authorized release certificates where applicable, overhaul or test reports, and traceability records. State your mandatory documents in the RFQ so availability is confirmed in writing.`,
    },
    {
      question: `Do you coordinate export shipments for ${industry.name} requirements?`,
      answer: `Yes. Our Houston desk coordinates protective export packing, commercial documentation, and freight-forwarder handoff. Incoterms, lead time, and destination requirements are stated clearly on each written quotation.`,
    },
  ];
}
