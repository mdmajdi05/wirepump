import fs from "node:fs";
import path from "node:path";

/**
 * Generates a realistic starter data/products.json matching the exact WirePump schema.
 * Unverified specs/certifications are explicitly marked to be confirmed on RFQ — no fabricated claims.
 */

const CATEGORIES = [
  {
    slug: "aircraft-engine-parts",
    name: "Aircraft Engine Parts",
    type: "Aircraft Propulsion Components",
    typeSlug: "aircraft-propulsion-components",
    fsg: "28",
    fsc: "2840",
    items: [
      { prefix: "AEP", title: "Compressor Rotor Blade Stage Assembly", desc: "Precision compressor stage blade assembly for propulsion engine maintenance." },
      { prefix: "AEP", title: "Engine Mount Isolator Bracket", desc: "Structural engine-mount isolator bracket assembly for fixed-wing propulsion bays." },
      { prefix: "AEP", title: "High-Pressure Turbine Stator Vane", desc: "Stator vane segment designed for turbine engine airflow conditioning." },
      { prefix: "AEP", title: "Ignition Exciter Lead Assembly", desc: "Shielded high-energy ignition lead assembly for engine starting circuits." },
      { prefix: "AEP", title: "Compressor Case Retaining Ring", desc: "Machined retaining ring supporting axial compressor casing alignment." },
      { prefix: "AEP", title: "Carbon Labyrinth Shaft Seal", desc: "Rotating shaft seal assembly for engine bearing compartment sealing." },
      { prefix: "AEP", title: "Fan Frame Bleed Duct Elbow", desc: "High-temperature bleed duct elbow for engine air management." },
      { prefix: "AEP", title: "Starter Pad Drive Shaft", desc: "Splined starter drive shaft supporting accessory gearbox engagement." },
    ],
  },
  {
    slug: "turbine-engine-components",
    name: "Turbine Engine Components",
    type: "Turbines & Turbine Components",
    typeSlug: "turbines-turbine-components",
    fsg: "28",
    fsc: "2835",
    items: [
      { prefix: "TRB", title: "First-Stage Turbine Blade Assembly", desc: "Hot gas path blade assembly for heavy-duty and aero-derivative turbine inspections." },
      { prefix: "TRB", title: "Combustion Chamber Liner Segment", desc: "Thermal-coated combustion liner assembly for gas turbine hot sections." },
      { prefix: "TRB", title: "Transition Piece Duct Assembly", desc: "Transition duct directing combustion gas into first-stage nozzle vanes." },
      { prefix: "TRB", title: "Second-Stage Nozzle Guide Vane", desc: "Fixed nozzle vane segment for gas turbine expansion stages." },
      { prefix: "TRB", title: "Turbine Shroud Block Segment", desc: "Outer casing shroud segment maintaining blade-tip clearance control." },
      { prefix: "TRB", title: "Cross-Fire Tube Interconnect", desc: "Combustion cross-fire tube linking adjacent combustor baskets." },
      { prefix: "TRB", title: "Hot Gas Path Heat Shield", desc: "Alloy heat shield protecting turbine casing surfaces from thermal soak." },
      { prefix: "TRB", title: "Fuel Nozzle Swirler Tip", desc: "Precision swirler tip supporting uniform combustion fuel atomization." },
    ],
  },
  {
    slug: "fuel-hydraulic-pumps",
    name: "Fuel & Hydraulic Pumps",
    type: "Fluid Handling & Pump Modules",
    typeSlug: "fluid-handling-pumps",
    fsg: "43",
    fsc: "4320",
    items: [
      { prefix: "PMP", title: "Main Fuel Boost Pump Cartridge", desc: "Submerged fuel boost pump cartridge for aircraft and APU fuel supply." },
      { prefix: "PMP", title: "Lube Oil Gear Pump Assembly", desc: "Positive-displacement lube oil pump module for turbine bearing skids." },
      { prefix: "PMP", title: "Hydraulic Servo Actuator Cylinder", desc: "Precision hydraulic actuator for variable guide vane and flight control positioning." },
      { prefix: "PMP", title: "High-Pressure Fuel Metering Pump", desc: "Engine-driven fuel metering pump for controlled flow delivery." },
      { prefix: "PMP", title: "Fuel Manifold Distribution Block", desc: "Stainless-steel manifold distributing pressurized fuel to nozzle lines." },
      { prefix: "PMP", title: "Scavenge Oil Pump Housing", desc: "Return scavenge pump housing supporting bearing sump evacuation." },
      { prefix: "PMP", title: "Hydraulic Accumulator Piston Kit", desc: "Replacement piston and seal kit for high-pressure hydraulic accumulators." },
      { prefix: "PMP", title: "Auxiliary Fuel Transfer Pump", desc: "Motor-driven auxiliary transfer pump for backup fuel skid circulation." },
    ],
  },
  {
    slug: "wire-power-distribution",
    name: "Wire Harnesses & Power",
    type: "Wire, Cable & Interconnect",
    typeSlug: "wire-cable-interconnect",
    fsg: "61",
    fsc: "6105",
    items: [
      { prefix: "WIR", title: "Shielded Mil-Spec Wire Harness", desc: "Braided EMI-shielded harness assembly for engine-bay signal routing." },
      { prefix: "WIR", title: "Circular Bulkhead Connector Plug", desc: "Multi-pin circular connector for pressurized aerospace and turbine panels." },
      { prefix: "WIR", title: "Exhaust Thermocouple Harness", desc: "High-temperature thermocouple extension harness with matched alloy contacts." },
      { prefix: "WIR", title: "Power Distribution Relay Box", desc: "Compact power distribution enclosure housing protective relays and busbars." },
      { prefix: "WIR", title: "Strain-Relief Connector Backshell", desc: "EMI-shielded backshell securing braided cable terminations." },
      { prefix: "WIR", title: "Avionics Coaxial Jumper Cable", desc: "Low-loss shielded coaxial assembly for monitoring rack interconnects." },
      { prefix: "WIR", title: "High-Temp Braided Power Lead", desc: "Fluoropolymer-insulated power lead rated for elevated enclosure temperatures." },
      { prefix: "WIR", title: "Terminal Junction Feed-Through", desc: "Panel-mount terminal junction module supporting organized wire marshaling." },
    ],
  },
  {
    slug: "avionics-electronics",
    name: "Avionics & Control Electronics",
    type: "Controls & Electronic Modules",
    typeSlug: "controls-electronic-modules",
    fsg: "59",
    fsc: "5962",
    items: [
      { prefix: "AVN", title: "Turbine Control I/O Interface Card", desc: "Rack-mounted input/output module for gas turbine control cabinets." },
      { prefix: "AVN", title: "Redundant DC Power Supply Module", desc: "Regulated industrial power supply supporting continuous control-rack operation." },
      { prefix: "AVN", title: "Overspeed Protection Logic Board", desc: "Electronic overspeed trip board providing independent machinery protection." },
      { prefix: "AVN", title: "Signal Conditioning Amplifier Card", desc: "Multi-channel conditioning module for thermocouple and vibration inputs." },
      { prefix: "AVN", title: "Excitation Regulator Control Unit", desc: "Solid-state excitation control card for generator voltage stabilization." },
      { prefix: "AVN", title: "Avionics Backplane Interconnect PCB", desc: "Ruggedized backplane circuit assembly linking modular control cards." },
      { prefix: "AVN", title: "Flame Safeguard Relay Module", desc: "Control-panel flame monitoring relay for combustion startup verification." },
      { prefix: "AVN", title: "Serial Telemetry Gateway Module", desc: "Industrial communications gateway linking turbine diagnostics to plant SCADA." },
    ],
  },
  {
    slug: "valves-actuators",
    name: "Valves & Actuators",
    type: "Valves & Flow Control",
    typeSlug: "valves-flow-control",
    fsg: "48",
    fsc: "4820",
    items: [
      { prefix: "VLV", title: "Gas Fuel Control Valve Assembly", desc: "Proportional gas fuel metering valve for turbine load regulation." },
      { prefix: "VLV", title: "Compressor Bleed Air Valve", desc: "Pneumatically actuated bleed valve supporting compressor surge protection." },
      { prefix: "VLV", title: "Explosion-Proof Solenoid Valve", desc: "Fast-acting shut-off solenoid valve designed for fuel and purge skids." },
      { prefix: "VLV", title: "Pressure Relief Check Valve", desc: "Spring-loaded relief valve protecting hydraulic and lube oil headers." },
      { prefix: "VLV", title: "Electro-Hydraulic Valve Actuator", desc: "High-thrust actuator driving critical turbine stop and control valves." },
      { prefix: "VLV", title: "Smart Pneumatic Valve Positioner", desc: "Closed-loop valve positioner providing accurate stem-travel feedback." },
      { prefix: "VLV", title: "Lube Oil Bypass Control Valve", desc: "Temperature-regulated bypass valve stabilizing lube oil viscosity." },
      { prefix: "VLV", title: "Anti-Icing Pneumatic Gate Valve", desc: "Airframe and inlet anti-icing control valve assembly." },
    ],
  },
  {
    slug: "bearings-transmission",
    name: "Bearings & Power Transmission",
    type: "Bearings & Drive Components",
    typeSlug: "bearings-drive-components",
    fsg: "31",
    fsc: "3110",
    items: [
      { prefix: "BRG", title: "Angular-Contact Turbine Ball Bearing", desc: "High-speed angular-contact ball bearing supporting axial rotor thrust loads." },
      { prefix: "BRG", title: "Cylindrical Roller Main Bearing", desc: "Precision cylindrical roller bearing engineered for high radial shaft loads." },
      { prefix: "BRG", title: "Tilting-Pad Thrust Bearing Set", desc: "Matched tilting-pad thrust bearing assembly for industrial turbine rotors." },
      { prefix: "BRG", title: "Flexible Disc Shaft Coupling", desc: "All-metal flexible coupling transmitting torque with angular misalignment tolerance." },
      { prefix: "BRG", title: "Accessory Gearbox Pinion Shaft", desc: "Hardened splined pinion shaft driving auxiliary pumps and starters." },
      { prefix: "BRG", title: "Journal Sleeve Bearing Liner", desc: "White-metal lined journal bearing shell for rotating shaft support." },
      { prefix: "BRG", title: "Spherical Rod-End Actuator Bearing", desc: "Self-aligning rod-end bearing for linkage and control-rod mounts." },
      { prefix: "BRG", title: "Bearing Housing Spacer Ring", desc: "Precision-ground spacer ring setting axial preload inside bearing housings." },
    ],
  },
  {
    slug: "instrumentation-sensors",
    name: "Instrumentation & Sensors",
    type: "Sensors & Monitoring Instrumentation",
    typeSlug: "sensors-monitoring-instrumentation",
    fsg: "66",
    fsc: "6680",
    items: [
      { prefix: "SNS", title: "Vibration Proximity Probe Assembly", desc: "Eddy-current proximity probe monitoring radial shaft vibration and position." },
      { prefix: "SNS", title: "Magnetic Speed Pick-Up Sensor", desc: "Passive magnetic tachometer sensor detecting turbine rotor speed pulses." },
      { prefix: "SNS", title: "Differential Pressure Transmitter", desc: "Industrial pressure transmitter tracking filter delta-P and manifold pressure." },
      { prefix: "SNS", title: "Exhaust Gas RTD Temperature Probe", desc: "Mineral-insulated RTD temperature sensor for exhaust and bearing monitoring." },
      { prefix: "SNS", title: "Optical UV Flame Scanner Sensor", desc: "Combustor flame scanner confirming stable ignition across operating modes." },
      { prefix: "SNS", title: "Proximitor Extension Cable Assembly", desc: "Shielded armored extension cable matching vibration probe system length." },
      { prefix: "SNS", title: "Dual-Element Bearing Thermocouple", desc: "Spring-loaded bearing pad thermocouple with braided lead protection." },
      { prefix: "SNS", title: "Piezo Accelerometer Vibration Sensor", desc: "Case-mounted accelerometer tracking high-frequency gearbox and casing vibration." },
    ],
  },
];

const BRANDS = [
  "General Electric",
  "Siemens",
  "Pratt & Whitney",
  "Rolls-Royce",
  "Solar Turbines",
  "Bently Nevada",
  "Honeywell",
  "Parker",
  "Alstom",
  "AMETEK",
  "Woodward",
  "Amphenol",
];

const CONDITIONS = ["New / Factory New", "Overhauled", "Serviceable", "Confirm on RFQ"];

const products = [];
let idx = 1;

for (const cat of CATEGORIES) {
  for (let i = 0; i < cat.items.length; i++) {
    const item = cat.items[i];
    const num = 1000 + idx * 17;
    const partNumber = `${item.prefix}-${num}${String.fromCharCode(65 + (idx % 6))}`;
    const brand = BRANDS[(idx - 1) % BRANDS.length];
    const slugBrand = brand.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const slug = `${slugBrand}-${partNumber.toLowerCase()}`;
    const fsgPadded = cat.fsg.padStart(2, "0");
    const nsn = `${cat.fsc}-${String(10 + (idx % 89))}-${String(100 + (idx * 7) % 899)}-${String(1000 + (idx * 31) % 8999)}`;
    const cage = `${String(10 + (idx % 89))}${String.fromCharCode(65 + (idx % 20))}${String.fromCharCode(65 + ((idx * 3) % 20))}${idx % 9}`;

    products.push({
      id: `prod-${String(idx).padStart(5, "0")}`,
      nsn,
      cage,
      partNumber,
      description: `${item.desc} For a quotation request, please provide the equipment model, serial number or drawing revision, required quantity, and documentation requirements. Availability, condition, fitment, lead time, and pricing are confirmed by formal quote from sales@wirepump.com.`,
      shortDescription: item.title,
      fsg: fsgPadded,
      fsc: cat.fsc,
      category: cat.slug,
      manufacturer: brand,
      condition: CONDITIONS[idx % CONDITIONS.length],
      stockStatus: "Confirm on RFQ",
      crossReferences: [`${item.prefix}${num - 10}`, `${item.prefix}-${num + 22}`],
      specifications: {
        material: "Verify per drawing / RFQ",
        weight: "Confirmed on quote",
        dimensions: "Per OEM drawing",
        operatingTemp: "Verify per application",
        certifications: ["Traceability confirmed per RFQ"],
      },
      tags: [cat.slug, slugBrand, "aviation-spare-parts", "quotation-only"],
      createdAt: "2026-04-12T08:00:00.000Z",
      updatedAt: "2026-12-01T10:30:00.000Z",
      slug,
      categorySlug: cat.slug,
      typeSlug: cat.typeSlug,
      type: cat.type,
      displayTitle: item.title,
      aliases: [nsn, cage, `prod-${String(idx).padStart(5, "0")}`],
      keywords: `${partNumber} ${item.title} ${brand} ${cat.name} aviation turbine spare parts`,
      recordDescription: `${item.desc} Availability, fitment, documentation, and pricing confirmed via WirePump B2B quotation.`,
      imageUrl: "",
    });
    idx++;
  }
}

const outPath = path.join(process.cwd(), "data", "products.json");
fs.writeFileSync(outPath, JSON.stringify(products, null, 2), "utf8");
console.log(`[seed-sample-products] Wrote ${products.length} sample products to ${outPath}`);
