import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight, Receipt, Calculator, Sparkles, Scale, CalendarCheck, FileText, BookOpen, Camera, Check, Tag } from 'lucide-react';

export const LandingPage = () => {
  const [numTravelers, setNumTravelers] = useState(5);
  const [totalExpenses, setTotalExpenses] = useState(5000);
  const [studentDiscount, setStudentDiscount] = useState(true);
  const [hasSponsor, setHasSponsor] = useState(true);
  const [activeFeatureTab, setActiveFeatureTab] = useState('itinerary');
  const featureSelectorRef = useRef(null);

  useEffect(() => {
    const selector = featureSelectorRef.current;
    const active = selector?.querySelector('[aria-pressed="true"]');
    if (!selector || !active || selector.scrollWidth <= selector.clientWidth) return;
    const bounds = selector.getBoundingClientRect();
    const selected = active.getBoundingClientRect();
    if (selected.left < bounds.left || selected.right > bounds.right) {
      const offset = selected.left - bounds.left - (selector.clientWidth - selected.width) / 2;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      selector.scrollBy({ left: offset, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [activeFeatureTab]);
  // Feature Explorer Modules
  const featureModules = [
    {
      id: 'itinerary',
      title: 'Day-by-Day Itinerary',
      icon: Compass,
      badge: 'COLLABORATIVE TIMELINE',
      color: 'var(--color-meadow)',
      tagline: 'Time-slotted multi-day schedule with direct cost & booking integration',
      description: 'Organize each day into Morning, Afternoon, Evening, and Night blocks. Tag activities with categories like Dining, Lodging, Transport, and Adventures. Attach actual expenses and bookings directly to specific blocks with 1-click.',
      highlights: [
        'Time slot grouping: Morning, Afternoon, Evening, Night & Custom hours',
        'Direct 1-click links to group expenses and OCR receipt scans',
        'Auto-generate itinerary from confirmed bookings and trip dates',
        'Visual category tags with cost estimates vs actual variances'
      ]
    },
    {
      id: 'expenses',
      title: 'Expenses & Side Quests',
      icon: Receipt,
      badge: 'ADVANCED SPLITTING',
      color: 'var(--color-river-blue)',
      tagline: 'Equal, percentage, tiered multipliers & isolated side-quest sub-groups',
      description: 'No more one-size-fits-all splitting. Split by exact amounts, percentage shares, or custom multipliers (Student 0.8x, Sponsor 1.5x). Run Side Quests for private sub-adventures (e.g., scuba diving) without billing uninvolved friends.',
      highlights: [
        '4 Split Modes: Equal, Weighted %, Custom Amounts & Multipliers',
        'Side Quests: Isolate sub-group costs from non-participating members',
        'Multi-Payer support: Record expenses funded by multiple people',
        'Automated early departure freeze so departed travelers aren\'t billed'
      ]
    },
    {
      id: 'ocr',
      title: 'Smart Receipt OCR',
      icon: Camera,
      badge: 'AUTOMATED SCANNER',
      color: 'var(--color-sun-yellow)',
      tagline: 'Instant itemized bill extraction with drag-and-drop participant assignment',
      description: 'Snap a picture of any cafe bill, grocery invoice, or tour receipt. The OCR engine parses line items, taxes, tips, and service fees, letting you assign individual meals and drinks to specific travelers in seconds.',
      highlights: [
        'Instant camera upload or drag-and-drop bill image processing',
        'Automated line-item, subtotal, tax, and tip extraction',
        'Assign items to one or multiple travelers with individual checkboxes',
        'Direct ledger injection into trip expenses with verified receipts'
      ]
    },
    {
      id: 'bookings',
      title: 'Bookings & Reservations',
      icon: CalendarCheck,
      badge: 'CENTRALIZED VAULT',
      color: '#a78bfa',
      tagline: 'All flights, hotels, Airbnb stays, car rentals & tickets in one secure hub',
      description: 'Keep your group organized with structured reservation cards. Track confirmation numbers, check-in / check-out times, departure gates, ticket attachments, and reservation statuses (Confirmed, Pending, Cancelled).',
      highlights: [
        'Support for Flights, Hotels, Airbnbs, Car Rentals, Trains & Events',
        'Store confirmation codes, provider links, and voucher attachments',
        'Track payer attribution and shared cost distribution seamlessly',
        'Sync booking dates directly into your master trip itinerary'
      ]
    },
    {
      id: 'settlement',
      title: 'Settlement & Debt Minimizer',
      icon: Scale,
      badge: 'GRAPH SIMPLIFICATION',
      color: 'var(--color-meadow)',
      tagline: 'Greedy algorithm that collapses complex debt webs into minimum payments',
      description: 'Eliminate awkward multi-way transfers. TripLedger calculates the mathematical net balances of every traveler and optimizes debts to minimize the total number of transactions required to settle up completely.',
      highlights: [
        'Reduces N*(N-1)/2 complex debts to at most N-1 simple direct transfers',
        'Direct UPI & payment tracking with 1-click "Mark as Paid" status',
        'Interactive Settlement Matrix showing pairwise balance details',
        'Audit-verified receipts for each settled payment'
      ]
    },
    {
      id: 'ledger',
      title: 'Double-Entry Audit Ledger',
      icon: BookOpen,
      badge: 'MATHEMATICAL RIGOR',
      color: 'var(--color-river-blue)',
      tagline: 'Strict debit and credit financial accounting with immutable audit trail',
      description: 'Built on real accounting principles. Every transaction generates matching debit and credit entries. Every recalculation, refund, and payment is permanently timestamped for complete trust and transparency.',
      highlights: [
        'Strict Double-Entry bookkeeping: Total Debits strictly equal Total Credits',
        'Immutable timestamped transaction log with actor ID tracking',
        'Filterable audit view by traveler, date range, and expense category',
        'Zero math discrepancies — guaranteed financial accuracy'
      ]
    },
    {
      id: 'recommendations',
      title: 'Smart AI Recommendations',
      icon: Sparkles,
      badge: 'DESTINATION AI',
      color: 'var(--color-sun-yellow)',
      tagline: 'Curated spots, cafes, attractions & activities with 1-click itinerary add',
      description: 'Discover the best attractions, dining hotspots, adventure activities, nightlife, and local travel tips for your destination. Easily add any recommended place straight into your daily schedule with a single click.',
      highlights: [
        'Curated categories: Dining, Sightseeing, Adventure, Nightlife & Hidden Gems',
        'Real-time destination switching for multi-city road trips',
        '1-click "Add to Itinerary" with pre-filled category and location details',
        'Detailed descriptions, price hints, and insider tips'
      ]
    },
    {
      id: 'reports',
      title: 'Trip Financial Reports',
      icon: FileText,
      badge: 'EXECUTIVE EXPORT',
      color: '#fb923c',
      tagline: 'Visual category analytics, per-person statements & PDF / CSV ledger export',
      description: 'Get a crystal-clear post-trip financial debrief. View category spending charts, budget variance reports, individual statements for each member, and download complete PDF and CSV files for tax or personal records.',
      highlights: [
        'Category breakdown charts: Food, Lodging, Transport, Activities, Misc',
        'Individual statements: exactly what each member paid, consumed & settled',
        'Budget vs Actual variance metrics with over-budget alerts',
        'Print-ready PDF reports and raw ledger CSV exports'
      ]
    }
  ];

  const currentFeature = featureModules.find(m => m.id === activeFeatureTab) || featureModules[0];


  const standardCount = numTravelers - Number(studentDiscount) - Number(hasSponsor);
  const totalWeight = standardCount + (studentDiscount ? 0.8 : 0) + (hasSponsor ? 1.5 : 0);
  const baseShare = totalExpenses / totalWeight;
  const features = [
    { icon: Compass, title: 'Plan itineraries', text: 'Build a shared day-by-day schedule for activities and stops.' },
    { icon: CalendarCheck, title: 'Organize bookings', text: 'Keep flights, stays, and reservations together.' },
    { icon: Receipt, title: 'Split expenses', text: 'Track shared costs with equal or custom splits.' },
    { icon: Camera, title: 'Scan receipts', text: 'Extract bill items and assign them to travelers.' },
    { icon: Scale, title: 'Settle balances', text: 'See who owes whom and simplify group payments.' },
    { icon: Sparkles, title: 'Discover places', text: 'Explore destination suggestions for your itinerary.' }
  ];
  const steps = [
    { title: 'Create your trip', text: 'Set up a trip and invite your group.' },
    { title: 'Plan and track', text: 'Add plans, bookings, and shared expenses as you go.' },
    { title: 'Settle up', text: 'Review balances and record payments.' }
  ];

  return (
    <main className="landing-page">
      <section className="landing-hero">
        <div className="landing-container">
          <div className="landing-intro">
            <h1 className="deacon-display">
              Plan together.<br />
              Split precisely.<br />
              <span>Settle without the drama.</span>
            </h1>
            <p>Plan group trips, manage bookings, scan receipts, and split costs together.</p>
            <Link to="/register" className="btn-meadow">
              Start free trip <ArrowRight size={18} />
            </Link>
          </div>
          <div className="landing-artwork">
            <img src="/forest.png" alt="Vintage forest expedition artwork" />
          </div>
        </div>
      </section>

      <section className="landing-tools" id="trip-tools">
        <div className="landing-container">
          <h2>Trip essentials</h2>
          <div className="landing-features">
            {features.map(({ icon: Icon, title, text }) => (
              <article className="card landing-feature" key={title}>
                <Icon size={24} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>

          <section className="landing-how" aria-labelledby="landing-how-title">
            <h2 id="landing-how-title">How it works</h2>
            <ol className="landing-steps">
              {steps.map(({ title, text }, index) => (
                <li key={title}>
                  <span className="landing-step-number" aria-hidden="true">0{index + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="landing-options">

              <section id="feature-explorer" className="landing-preview-panel">
                <div className="feature-explorer-inner">

                  <header className="feature-explorer-heading">
                    <div>
                      <span className="feature-eyebrow">TripLedger toolkit</span>
                      <h2>Feature previews</h2>
                      <p>Explore the tools for planning, tracking, and settling a trip.</p>
                    </div>
                    <span className="feature-browse-hint">Swipe to browse <ArrowRight size={14} aria-hidden="true" /></span>
                  </header>

                  <div ref={featureSelectorRef} className="feature-selector" role="group" aria-label="Choose a feature">
                    {featureModules.map((m, index) => {
                      const Icon = m.icon;
                      const isActive = activeFeatureTab === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          className="feature-option"
                          aria-pressed={isActive}
                          aria-controls="feature-preview-content"
                          onClick={() => setActiveFeatureTab(m.id)}
                        >
                          <span className="feature-option-icon"><Icon size={18} aria-hidden="true" /></span>
                          <span className="feature-option-title">{m.title}</span>
                          <span className="feature-option-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Module Interactive Display Card */}
                  <div id="feature-preview-content" className="feature-preview-card" role="region" aria-labelledby="feature-preview-title">
                    <div className="feature-preview-columns">
                      {/* Left Column: Details */}
                      <div className="feature-preview-details">
                        <div className="feature-preview-meta">
                          <span className="feature-preview-tag">{currentFeature.badge}</span>
                          <span className="feature-preview-count">{String(featureModules.findIndex(m => m.id === currentFeature.id) + 1).padStart(2, '0')} / {String(featureModules.length).padStart(2, '0')}</span>
                        </div>
                        <h3 id="feature-preview-title">{currentFeature.title}</h3>
                        <p className="feature-preview-tagline">{currentFeature.tagline}</p>
                        <p className="feature-preview-description">
                          {currentFeature.description}
                        </p>

                        <div className="feature-preview-highlights">
                          {currentFeature.highlights.map((h, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'var(--color-forest-ink)', fontWeight: 500 }}>
                              <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'rgba(85,221,74,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '2px' }}>
                                <Check size={13} color="var(--color-forest-ink)" />
                              </div>
                              <span>{h}</span>
                            </div>
                          ))}
                        </div>

                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                          <Link to="/register" className="btn-primary">
                            Get started <ArrowRight size={16} />
                          </Link>
                          <Link to="/login" className="btn-secondary">
                            Sign in
                          </Link>
                        </div>
                      </div>

                      {/* Feature example */}
                      <div className="feature-live-preview">
                        <div className="feature-live-header">
                          <span>Example preview</span>
                          <span className="feature-sample-badge">Sample data</span>
                        </div>
                        {/* Tab Specific Live Previews */}
                        {activeFeatureTab === 'itinerary' && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-meadow)' }}>DAY 02 • SATURDAY, OCT 18</span>
                              <span style={{ fontSize: '11px', color: 'var(--color-moss-gray)' }}>3 Planned Blocks • ₹3,800 Total</span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {/* Block 1 */}
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px', borderLeft: '3px solid #ea580c' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-moss-gray)', marginBottom: '4px' }}>
                                  <span>🌅 MORNING (08:30 - 10:30)</span>
                                  <span style={{ color: '#ea580c', fontWeight: 700 }}>🍽️ DINING</span>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '14px', color: '#ffffff' }}>Artisan Bakery & Cafe Breakfast</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '6px', color: '#d1d5db' }}>
                                  <span>📍 Old Town Square</span>
                                  <span style={{ color: 'var(--color-meadow)', fontWeight: 700 }}>₹1,400 (Linked to Expense #12)</span>
                                </div>
                              </div>

                              {/* Block 2 */}
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px', borderLeft: '3px solid #16a34a' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-moss-gray)', marginBottom: '4px' }}>
                                  <span>☀️ AFTERNOON (13:00 - 16:30)</span>
                                  <span style={{ color: '#16a34a', fontWeight: 700 }}>🏄 ACTIVITY</span>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '14px', color: '#ffffff' }}>River Rafting & Cliff Jump Expedition</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '6px', color: '#d1d5db' }}>
                                  <span>📍 Rapids Sector 4</span>
                                  <span style={{ color: '#a78bfa', fontWeight: 700 }}>🎫 Booking #BK-902 Attached</span>
                                </div>
                              </div>

                              {/* Block 3 */}
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px', borderLeft: '3px solid #7c3aed' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--color-moss-gray)', marginBottom: '4px' }}>
                                  <span>🌇 EVENING (18:00 - 20:00)</span>
                                  <span style={{ color: '#7c3aed', fontWeight: 700 }}>🚗 TRANSPORT</span>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: '14px', color: '#ffffff' }}>Sunset Mountain Shuttle to Villa</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '6px', color: '#d1d5db' }}>
                                  <span>📍 Hilltop Lookouts</span>
                                  <span style={{ color: 'var(--color-river-blue)', fontWeight: 700 }}>Shared among 5 members</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {activeFeatureTab === 'expenses' && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-river-blue)' }}>ACTIVE GROUP EXPENSES</span>
                              <span className="badge badge-sidequest" style={{ fontSize: '10px' }}>1 SIDE QUEST ACTIVE</span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {/* Standard Shared */}
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: '14px' }}>Villa Rental (3 Nights)</span>
                                  <span style={{ color: 'var(--color-meadow)', fontWeight: 800, fontSize: '15px' }}>₹24,000</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-moss-gray)', marginTop: '4px' }}>
                                  <span>Paid by Alex • Split: Equal (5 members)</span>
                                  <span style={{ color: '#93c5fd' }}>₹4,800/person</span>
                                </div>
                              </div>

                              {/* Side Quest Item */}
                              <div style={{ backgroundColor: 'rgba(126,34,206,0.18)', borderRadius: '10px', padding: '12px', border: '1px solid rgba(216,180,254,0.3)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                    <span className="badge badge-sidequest" style={{ fontSize: '9px', padding: '2px 6px' }}>SIDE QUEST</span>
                                    <span style={{ fontWeight: 700, fontSize: '14px' }}>Scuba Diving Gear & Boat</span>
                                  </div>
                                  <span style={{ color: '#d8b4fe', fontWeight: 800, fontSize: '15px' }}>₹6,000</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#e9d5ff', marginTop: '4px' }}>
                                  <span>Only Alex, Maya & Carter (3/5 members)</span>
                                  <span style={{ fontWeight: 700 }}>₹2,000/adventurer</span>
                                </div>
                                <div style={{ fontSize: '11px', color: '#c084fc', marginTop: '4px', fontStyle: 'italic' }}>
                                  🔒 Uninvolved travelers excluded automatically
                                </div>
                              </div>

                              {/* Tiered Multiplier Split */}
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: '14px' }}>Group Banquet Dinner</span>
                                  <span style={{ color: 'var(--color-sun-yellow)', fontWeight: 800, fontSize: '15px' }}>₹7,500</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-moss-gray)', marginTop: '4px' }}>
                                  <span>Tiered: Sponsor (1.5x), Student (0.8x)</span>
                                  <span style={{ color: 'var(--color-paper-cream)' }}>₹1,132 to ₹2,122</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {activeFeatureTab === 'ocr' && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-sun-yellow)' }}>OCR PARSED RECEIPT: CAFE NIRVANA</span>
                              <span className="badge badge-success" style={{ fontSize: '10px' }}>✓ 100% CONFIDENCE</span>
                            </div>

                            <div style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '10px', padding: '12px', marginBottom: '10px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderBottom: '1px dashed rgba(255,255,255,0.15)', paddingBottom: '6px', marginBottom: '6px' }}>
                                <span>2x Wood-Fired Margherita Pizza</span>
                                <span style={{ fontWeight: 700 }}>₹900.00 → (Alex, Maya)</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderBottom: '1px dashed rgba(255,255,255,0.15)', paddingBottom: '6px', marginBottom: '6px' }}>
                                <span>1x Truffle Pasta & Garlic Bread</span>
                                <span style={{ fontWeight: 700 }}>₹650.00 → (Carter)</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderBottom: '1px dashed rgba(255,255,255,0.15)', paddingBottom: '6px', marginBottom: '6px' }}>
                                <span>4x Specialty Cold Brews</span>
                                <span style={{ fontWeight: 700 }}>₹800.00 → (All Members)</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-moss-gray)' }}>
                                <span>Taxes & 10% Service Charge</span>
                                <span>₹235.00 → (Proportional)</span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', backgroundColor: 'rgba(85,221,74,0.15)', borderRadius: '8px', border: '1px solid rgba(85,221,74,0.3)' }}>
                              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-meadow)' }}>Total Bill: ₹2,585.00</span>
                              <span style={{ fontSize: '11px', color: '#ffffff' }}>✓ Injected to Ledger with Image Proof</span>
                            </div>
                          </div>
                        )}

                        {activeFeatureTab === 'bookings' && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 800, fontSize: '14px', color: '#a78bfa' }}>CENTRALIZED RESERVATIONS</span>
                              <span style={{ fontSize: '11px', color: 'var(--color-moss-gray)' }}>4 Active Bookings</span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              {/* Flight */}
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: '13px' }}>✈️ Indigo Flight 6E-204 (DEL → KUU)</span>
                                  <span className="badge badge-success" style={{ fontSize: '9px' }}>CONFIRMED</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-moss-gray)', marginTop: '4px' }}>
                                  <span>PNR: <strong>6EQK92</strong> • Departs: 07:15 AM</span>
                                  <span style={{ color: 'var(--color-paper-cream)' }}>₹18,200 (4 Pax)</span>
                                </div>
                              </div>

                              {/* Hotel */}
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: '13px' }}>🏨 Cedar Ridge Alpine Chalet</span>
                                  <span className="badge badge-success" style={{ fontSize: '9px' }}>CONFIRMED</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-moss-gray)', marginTop: '4px' }}>
                                  <span>Conf: <strong>#CR-88910</strong> • Check-in: 02:00 PM</span>
                                  <span style={{ color: 'var(--color-paper-cream)' }}>₹32,000 (3 Nights)</span>
                                </div>
                              </div>

                              {/* Car Rental */}
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: '13px' }}>🚗 4x4 Mountain SUV Rental</span>
                                  <span className="badge badge-primary" style={{ fontSize: '9px' }}>RESERVED</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--color-moss-gray)', marginTop: '4px' }}>
                                  <span>Pickup: Airport Counter • Self Drive</span>
                                  <span style={{ color: 'var(--color-paper-cream)' }}>₹8,400</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {activeFeatureTab === 'settlement' && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-meadow)' }}>DEBT MINIMIZER: 10 DEBTS → 2 PAYMENTS</span>
                              <span className="badge badge-success" style={{ fontSize: '10px' }}>OPTIMIZED</span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              <div style={{ backgroundColor: 'rgba(85,221,74,0.12)', borderRadius: '10px', padding: '12px', border: '1px solid rgba(85,221,74,0.25)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: '14px' }}>Carter pays Alex</span>
                                  <span style={{ color: 'var(--color-meadow)', fontWeight: 800, fontSize: '16px' }}>₹3,450</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#d1d5db', marginTop: '6px' }}>
                                  <span>UPI: <code>alex@okhdfc</code></span>
                                  <span style={{ color: '#86efac', fontWeight: 700 }}>✓ Settled & Marked Paid</span>
                                </div>
                              </div>

                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 700, fontSize: '14px' }}>Maya pays Alex</span>
                                  <span style={{ color: 'var(--color-river-blue)', fontWeight: 800, fontSize: '16px' }}>₹1,820</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#d1d5db', marginTop: '6px' }}>
                                  <span>UPI: <code>alex@okhdfc</code></span>
                                  <span style={{ color: 'var(--color-sun-yellow)', fontWeight: 700 }}>⏳ Pending UPI Transfer</span>
                                </div>
                              </div>

                              <div style={{ fontSize: '11px', color: 'var(--color-moss-gray)', textAlign: 'center', paddingTop: '6px' }}>
                                ⚡ 8 intermediate circular debts removed automatically
                              </div>
                            </div>
                          </div>
                        )}

                        {activeFeatureTab === 'ledger' && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-river-blue)' }}>DOUBLE-ENTRY AUDIT LOG</span>
                              <span className="badge badge-success" style={{ fontSize: '10px' }}>Σ DEBITS = Σ CREDITS</span>
                            </div>

                            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', padding: '10px', borderRadius: '8px' }}>
                                <div style={{ color: 'var(--color-moss-gray)' }}>TX-89104 | 2026-10-18 14:22:01 | Villa Payment</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#86efac', marginTop: '4px' }}>
                                  <span>CR: Asset/Cash (Alex)</span>
                                  <span>₹24,000.00</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#93c5fd' }}>
                                  <span>DR: Expense/Lodging (5 Members)</span>
                                  <span>₹24,000.00</span>
                                </div>
                              </div>

                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', padding: '10px', borderRadius: '8px' }}>
                                <div style={{ color: 'var(--color-moss-gray)' }}>TX-89105 | 2026-10-18 19:40:15 | Scuba Side Quest</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#86efac', marginTop: '4px' }}>
                                  <span>CR: Asset/Cash (Maya)</span>
                                  <span>₹6,000.00</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#d8b4fe' }}>
                                  <span>DR: SideQuest/Activity (3 Members)</span>
                                  <span>₹6,000.00</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {activeFeatureTab === 'recommendations' && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 800, fontSize: '14px', color: 'var(--color-sun-yellow)' }}>AI CURATED PLACES FOR MANALI</span>
                              <span className="badge badge-warning" style={{ fontSize: '10px' }}>AI RECOMMENDATIONS</span>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                  <div>
                                    <span style={{ fontWeight: 700, fontSize: '13px' }}>🌲 Jogini Waterfall Sunrise Trek</span>
                                    <div style={{ fontSize: '11px', color: 'var(--color-moss-gray)', marginTop: '2px' }}>Vashisht Village • 2.5 hrs • Moderate Trail</div>
                                  </div>
                                  <span className="badge badge-success" style={{ fontSize: '9px' }}>+ ADD TO ITINERARY</span>
                                </div>
                              </div>

                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                  <div>
                                    <span style={{ fontWeight: 700, fontSize: '13px' }}>☕ Drifter's Cafe & Live Acoustic</span>
                                    <div style={{ fontSize: '11px', color: 'var(--color-moss-gray)', marginTop: '2px' }}>Old Manali • Wood-fired Pizzas & Local Cider</div>
                                  </div>
                                  <span className="badge badge-success" style={{ fontSize: '9px' }}>+ ADD TO ITINERARY</span>
                                </div>
                              </div>

                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '10px', padding: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                  <div>
                                    <span style={{ fontWeight: 700, fontSize: '13px' }}>🪂 Solang Valley Tandem Paragliding</span>
                                    <div style={{ fontSize: '11px', color: 'var(--color-moss-gray)', marginTop: '2px' }}>Solang Valley • High altitude flights with GoPro</div>
                                  </div>
                                  <span className="badge badge-success" style={{ fontSize: '9px' }}>+ ADD TO ITINERARY</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {activeFeatureTab === 'reports' && (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                              <span style={{ fontWeight: 800, fontSize: '14px', color: '#fb923c' }}>FINANCIAL DEBRIEF REPORT</span>
                              <span className="badge badge-warning" style={{ fontSize: '10px' }}>EXPORT READY</span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', padding: '10px', borderRadius: '8px' }}>
                                <div style={{ fontSize: '10px', color: 'var(--color-moss-gray)' }}>TOTAL SPEND</div>
                                <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--color-paper-cream)' }}>₹62,400</div>
                              </div>
                              <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', padding: '10px', borderRadius: '8px' }}>
                                <div style={{ fontSize: '10px', color: 'var(--color-moss-gray)' }}>BUDGET UTILIZATION</div>
                                <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--color-meadow)' }}>89.1% (Safe)</div>
                              </div>
                            </div>

                            <div style={{ backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: '8px', padding: '10px', fontSize: '11px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Lodging (Villa & Hotels)</span>
                                <span style={{ fontWeight: 700 }}>₹32,000 (51.3%)</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Food & Group Dinners</span>
                                <span style={{ fontWeight: 700 }}>₹14,200 (22.7%)</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Transport & Car Rentals</span>
                                <span style={{ fontWeight: 700 }}>₹9,800 (15.7%)</span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Activities & Side Quests</span>
                                <span style={{ fontWeight: 700 }}>₹6,400 (10.3%)</span>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                              <button className="btn-secondary" style={{ flex: 1, padding: '6px', fontSize: '11px', justifyContent: 'center' }}>
                                📄 Download PDF
                              </button>
                              <button className="btn-secondary" style={{ flex: 1, padding: '6px', fontSize: '11px', justifyContent: 'center' }}>
                                📊 Export CSV
                              </button>
                            </div>
                          </div>
                        )}

                      </div>

                    </div>
                  </div>

                </div>
              </section>


            <section className="landing-calculator-panel" aria-labelledby="landing-calculator-title">
              <h2 id="landing-calculator-title"><Calculator size={24} aria-hidden="true" /> Split calculator</h2>
              <p>Adjust the group size and expenses to preview each person's share.</p>
              <div className="landing-calculator">
                <label>
                  <span>Total expenses <strong>₹{totalExpenses.toLocaleString('en-IN')}</strong></span>
                  <input type="range" min="500" max="20000" step="500" value={totalExpenses}
                    onChange={event => setTotalExpenses(Number(event.target.value))} />
                </label>
                <label>
                  <span>Travelers <strong>{numTravelers}</strong></span>
                  <input type="range" min="2" max="12" value={numTravelers}
                    onChange={event => setNumTravelers(Number(event.target.value))} />
                </label>
                <label className="landing-toggle">
                  <input type="checkbox" checked={studentDiscount} onChange={event => setStudentDiscount(event.target.checked)} />
                  Include one student (0.8×)
                </label>
                <label className="landing-toggle">
                  <input type="checkbox" checked={hasSponsor} onChange={event => setHasSponsor(event.target.checked)} />
                  Include one sponsor (1.5×)
                </label>
                <div className="landing-calculator-result" aria-live="polite">
                  {standardCount > 0 && <div>Standard share <strong>₹{baseShare.toFixed(2)}</strong></div>}
                  {studentDiscount && <div>Student share <strong>₹{(baseShare * 0.8).toFixed(2)}</strong></div>}
                  {hasSponsor && <div>Sponsor share <strong>₹{(baseShare * 1.5).toFixed(2)}</strong></div>}
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
};

export default LandingPage;
