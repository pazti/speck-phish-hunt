"use strict";

/*
  Speck Phish Hunt content and grading.
  Scenarios live in Rizzbase at runtime. This file is the seed content
  and the pure grading rules, so tests can prove scoring without a server.
*/

const SCENARIOS = [
  {
    id: "fake-gtbank-block",
    channel: "Text message",
    sender: "GTBank Alert",
    title: "Account block warning",
    body: "Dear customer, your GTBank account will be blocked within 24 hours. Verify your BVN and OTP immediately at gtbank-verify.xyz/login or your account will be deactivated. Act now!",
    isScam: true,
    flags: ["The link borrows the GTBank name but is not gtbank.com", "It asks for BVN and OTP", "It creates panic with a 24 hour deadline", "The greeting does not know your name"],
    lesson: "Your bank will never ask you to send BVN or OTP through a link. Open the bank app yourself."
  },
  {
    id: "safe-transfer-alert",
    channel: "Bank app notice",
    sender: "Your bank app",
    title: "Transfer successful",
    body: "Hello Paul, your transfer of 20,000 naira to Adaeze was successful. Your new balance is shown inside the app. If this was not you, open the app and use the help section.",
    isScam: false,
    flags: ["It uses your name", "It asks for no secret and no payment", "It sends you back into the official app"],
    lesson: "Safe notices inform you. They do not rush you into a link or ask for secrets."
  },
  {
    id: "fake-grant-fee",
    channel: "WhatsApp",
    sender: "0803 123 4567",
    title: "Federal grant winner",
    body: "CONGRATULATIONS! You have won a federal grant of 850,000 naira. Pay a processing fee of 5,000 naira to claim your cash prize. Chat us on WhatsApp to collect today.",
    isScam: true,
    flags: ["Unexpected free money", "A fee is demanded before the prize", "A personal number speaks for a federal programme"],
    lesson: "Paying a fee to release free money is the trap. The fee is the real target."
  },
  {
    id: "safe-otp-warning",
    channel: "Text message",
    sender: "OPay",
    title: "Your one time code",
    body: "Your OPay code is 482913. It expires in 10 minutes. Never share this code with anyone, including anyone claiming to be OPay staff.",
    isScam: false,
    flags: ["It warns you never to share the code", "It contains no link", "It asks you to do nothing except keep the code private"],
    lesson: "A real code message protects the code. A scam message asks you to reveal it."
  },
  {
    id: "fake-opay-pin",
    channel: "Text message",
    sender: "OPay Support",
    title: "Confirm your PIN",
    body: "OPay: unusual login detected. Confirm your PIN now at 0payweb.com/verify to secure your wallet before it is frozen.",
    isScam: true,
    flags: ["The link starts with zero, not the letter O", "It asks for your PIN", "It threatens a frozen wallet to rush you"],
    lesson: "Read link names letter by letter. One swapped character makes a fake page."
  },
  {
    id: "fake-jamb-result",
    channel: "WhatsApp",
    sender: "JAMB Updates",
    title: "Result upgrade",
    body: "JAMB result upgrade is open for a limited time. Send your registration number and 15,000 naira to upgrade your score before the portal closes tonight.",
    isScam: true,
    flags: ["Score upgrade for cash is not a real service", "Payment is demanded through a chat", "The deadline tonight is pressure"],
    lesson: "Official bodies do not sell results or upgrades through WhatsApp chats."
  },
  {
    id: "safe-school-notice",
    channel: "Email",
    sender: "registrar@university.edu.ng",
    title: "Semester registration opens Monday",
    body: "Dear Paul, course registration for the new semester opens on Monday. Please complete your registration through the student portal you normally use. The registry office can help in person during work hours.",
    isScam: false,
    flags: ["It uses your name", "It points to the portal you already know", "No secret, fee or rush is demanded"],
    lesson: "Calm notices that send you to known channels are the shape of real messages."
  },
  {
    id: "fake-delivery-fee",
    channel: "Text message",
    sender: "Delivery Notice",
    title: "Parcel held",
    body: "Your parcel could not be delivered. Pay a redelivery fee of 1,200 naira at parcel-track-ng.click/pay within 12 hours or it will be returned.",
    isScam: true,
    flags: ["You may not be expecting any parcel", "A small fee is used to harvest card details", "The link name is generic and the ending is often abused"],
    lesson: "Small delivery fees are bait for card details. Check orders inside the shop app."
  },
  {
    id: "fake-boss-whatsapp",
    channel: "WhatsApp",
    sender: "0809 555 0142",
    title: "Urgent request from your boss",
    body: "Hello, this is your manager. I changed my number. Please buy airtime worth 30,000 naira for a client now and send the codes here. Do not call my old line, I am in a meeting.",
    isScam: true,
    flags: ["A new number claims to be your boss", "It asks for airtime codes, which are cash", "It blocks the one check that would expose it, a call to the known number"],
    lesson: "Any new number asking for money must be verified through the old known number."
  },
  {
    id: "safe-meeting-invite",
    channel: "Email",
    sender: "team@speckinterface.example",
    title: "Screening rehearsal on Friday",
    body: "Hello Paul, your screening rehearsal is on Friday at 4pm in the main hall. Bring your laptop and your project notes. Reply to this email if the time no longer works for you.",
    isScam: false,
    flags: ["It uses your name and a clear place and time", "It asks for no secret and no money", "Replying is safe and normal"],
    lesson: "Real invitations are specific and ask for ordinary things."
  },
  {
    id: "fake-loan-approval",
    channel: "Text message",
    sender: "QuickLoan",
    title: "Loan approved",
    body: "Your loan of 500,000 naira is approved with no collateral. Claim it here bit.ly/loanclaim and pay the activation fee to receive your money today.",
    isScam: true,
    flags: ["A shortened link hides the destination", "An activation fee is demanded first", "Easy money with no checks is the lure"],
    lesson: "Real lenders do not hide behind shortened links or demand fees before a loan."
  },
  {
    id: "fake-crypto-double",
    channel: "Telegram",
    sender: "Crypto Gains Admin",
    title: "Double your money",
    body: "Send 50,000 naira in crypto and receive 100,000 naira back within one hour. Our last group filled in minutes. Do not miss this round.",
    isScam: true,
    flags: ["Guaranteed doubling is impossible to promise honestly", "Urgency pushes a fast transfer", "Crypto payments are hard to reverse"],
    lesson: "Any promise to double money quickly is a request to donate yours."
  },
  {
    id: "safe-mtn-balance",
    channel: "Text message",
    sender: "MTN",
    title: "Data balance",
    body: "Your data balance is 2.4 GB, valid until Sunday. Dial the usual code on your phone to check again or buy more through your normal channel.",
    isScam: false,
    flags: ["It only reports information", "It contains no link", "It points to the usual code you already know"],
    lesson: "Information only messages with no link and no request are usually safe."
  },
  {
    id: "fake-payroll-email",
    channel: "Email",
    sender: "payroll@speck-interface-pay.com",
    title: "Update your bank details",
    body: "Dear staff, payroll will run early this month. Update your bank account details today through the link below so your salary is not delayed. payroll-update.example.com/form",
    isScam: true,
    flags: ["The sender address is a look alike of the company name", "Bank details are requested through a form link", "Salary delay is used as pressure"],
    lesson: "Check the full sender address, not just the display name, before trusting payroll mail."
  },
  {
    id: "fake-scholarship-fee",
    channel: "WhatsApp",
    sender: "Scholarship Desk",
    title: "You were selected",
    body: "Congratulations, you were selected for a full scholarship abroad. Send your passport photo and a screening fee of 25,000 naira today to secure your slot.",
    isScam: true,
    flags: ["Selection arrives without an application you remember", "A fee and passport photo are demanded at once", "The slot pressure stops checking"],
    lesson: "Real scholarships can be verified on official pages and do not collect fees by chat."
  },
  {
    id: "safe-bank-statement",
    channel: "Email",
    sender: "alerts@gtbank.com",
    title: "Your monthly statement is ready",
    body: "Hello Paul, your monthly statement is ready inside the GTBank app and internet banking. Sign in the way you normally do to view it. GTBank will never ask for your PIN or token by email.",
    isScam: false,
    flags: ["The sender uses the real gtbank.com address", "It sends you to sign in the normal way", "It reminds you that secrets are never requested"],
    lesson: "Even with a real sender address, the safe habit is to open the app yourself."
  },
  {
    id: "fake-pos-reversal",
    channel: "Phone call script",
    sender: "Unknown number",
    title: "Failed transfer reversal",
    body: "Hello, I am calling from your bank. A failed transfer of 48,000 naira is waiting to be reversed into your account. Read me the code that just entered your phone so I can release it now.",
    isScam: true,
    flags: ["A caller claims to be bank staff but rang from an unknown number", "The code on your phone is the real prize", "A reversal story creates hope and rush at the same time"],
    lesson: "No bank needs a code from your phone to return your own money. End the call and ring the number on your card."
  },
  {
    id: "safe-pos-receipt",
    channel: "Bank app notice",
    sender: "Your bank app",
    title: "Card payment approved",
    body: "Hello Paul, your card payment of 6,500 naira at the pharmacy was approved. Your receipt is saved inside the app. Nothing else is needed from you.",
    isScam: false,
    flags: ["It matches a payment you just made", "It asks for nothing", "The receipt lives inside the official app"],
    lesson: "Notices that match your own actions and ask for nothing are the calm shape of real alerts."
  },
  {
    id: "fake-job-offer",
    channel: "Email",
    sender: "hr@speckcareers-jobs.com",
    title: "You got the job",
    body: "Dear candidate, you have been selected for a remote role paying 450,000 naira monthly. No interview is needed. Send a training fee of 20,000 naira today so your laptop can be shipped.",
    isScam: true,
    flags: ["A job with no interview and a large salary", "The sender address borrows a company style name", "A training fee is demanded before work begins"],
    lesson: "Real employers interview you and pay you. They do not collect fees to release a laptop."
  },
  {
    id: "safe-interview-invite",
    channel: "Email",
    sender: "careers@speckinterface.example",
    title: "Interview invitation",
    body: "Hello Paul, thank you for applying for the cybersecurity screening. Your interview is on Friday at 10am. Please bring a valid identity card and arrive fifteen minutes early. Reply to this email if you need a new time.",
    isScam: false,
    flags: ["It follows an application you actually made", "It gives a place, a time and ordinary instructions", "No fee, secret or link is demanded"],
    lesson: "Real invitations continue a process you started and ask for ordinary things."
  },
  {
    id: "fake-bvn-linking",
    channel: "Text message",
    sender: "NIBSS Alert",
    title: "Link your BVN today",
    body: "Your BVN has not been linked and your account will be restricted tonight. Complete the linking now at bvn-link-portal.xyz and enter your full BVN and date of birth.",
    isScam: true,
    flags: ["A restriction tonight is pressure", "The link is not an official bank or government address", "Full BVN plus date of birth is identity material"],
    lesson: "BVN matters are handled inside your bank app or branch, never through a random link."
  },
  {
    id: "fake-rent-agent",
    channel: "WhatsApp",
    sender: "Property Agent",
    title: "Fine apartment, pay fast",
    body: "The two bedroom flat in Jos is still available but three people are coming today. Send the full rent of 600,000 naira now to hold it, and I will send the address after payment.",
    isScam: true,
    flags: ["Full rent is demanded before you see the flat", "The address is withheld until payment", "Other buyers are invented to rush you"],
    lesson: "Never pay rent for a home you have not inspected, with documents you have not verified."
  },
  {
    id: "safe-nysc-notice",
    channel: "Email",
    sender: "info@nysc.gov.ng",
    title: "Orientation camp reminder",
    body: "Dear Paul, this is a reminder that orientation camp opens next week. Please print your call up letter from the portal you registered on and bring the original documents listed there.",
    isScam: false,
    flags: ["The sender uses the official government address", "It sends you back to the portal you already used", "No payment or secret is requested"],
    lesson: "Official reminders point back to known portals instead of inventing new links."
  },
  {
    id: "fake-family-emergency",
    channel: "WhatsApp",
    sender: "0806 222 9910",
    title: "It is your brother",
    body: "Bro, it is me. My phone fell inside water and this is my friend number. I am stranded and need 35,000 naira now. Please send it fast and do not call my old number, it is off.",
    isScam: true,
    flags: ["A stranger number claims to be family", "The story blocks calling the known number", "Money is demanded fast with emotion doing the pushing"],
    lesson: "Family emergencies from new numbers must be verified through another known contact first."
  }
];

/*
  Generated bank. Each family below is a real Nigerian scam or safe notice
  pattern, written once with care and varied across banks, brands, names and
  amounts, so the bank passes two hundred scenarios without filler. Every
  generated scenario carries its own flags and lesson. The family tag stays
  on the server and keeps one game from repeating the same trick.
*/
function makeScenario(family, slug, channel, sender, title, body, isScam, flags, lesson, difficulty) {
  return {
    id: family + "-" + slug,
    family,
    channel,
    sender,
    title,
    body,
    isScam,
    flags,
    lesson,
    difficulty
  };
}

const BANKS = [
  ["GTBank", "gtbank.com", "gtbank-secure.xyz"],
  ["Access Bank", "accessbankplc.com", "access-verify.top"],
  ["FirstBank", "firstbanknigeria.com", "firstbank-alert.click"],
  ["UBA", "ubagroup.com", "uba-secure-login.xyz"],
  ["Zenith Bank", "zenithbank.com", "zenith-verify.top"],
  ["Stanbic IBTC", "stanbicibtc.com", "stanbic-alert.click"],
  ["Fidelity Bank", "fidelitybank.ng", "fidelity-secure.xyz"],
  ["Sterling Bank", "sterling.ng", "sterling-verify.top"]
];
BANKS.forEach(([bank, real, fake], i) => {
  SCENARIOS.push(makeScenario(
    "bank-block", String(i + 1), "Text message", bank + " Alert",
    "Account restriction warning",
    "Dear customer, your " + bank + " account will be restricted today. Confirm your BVN and card PIN now at " + fake + "/login to keep your account active.",
    true,
    ["The link borrows the " + bank + " name but is not " + real, "It asks for BVN and card PIN", "Restriction today is panic pressure"],
    "Open the " + bank + " app yourself. Real bank staff never collect BVN or PIN through a link.",
    i % 3 === 0 ? "Easy" : "Medium"
  ));
  SCENARIOS.push(makeScenario(
    "bank-credit", String(i + 1), "Bank app notice", bank + " app",
    "Money received",
    "Hello Paul, " + (18 + i * 7) + ",000 naira from " + ["Adaeze", "Tunde", "Blessing", "Ibrahim", "Chiamaka", "Segun", "Fatima", "Emeka"][i] +
      " has entered your " + bank + " account. Your updated balance is inside the app.",
    false,
    ["It names the sender and the amount", "It asks for no secret and no payment", "Details live inside the official app"],
    "Credit notices inform you. They do not send you to outside links.",
    "Easy"
  ));
});

const FINTECHS = [
  ["OPay", "opayweb.com", "0payweb.com"],
  ["PalmPay", "palmpay.com", "palmpay-secure.xyz"],
  ["Moniepoint", "moniepoint.com", "moniepoint-verify.top"],
  ["Kuda", "kuda.com", "kuda-secure.click"],
  ["FairMoney", "fairmoney.io", "fairmoney-alert.xyz"],
  ["Carbon", "getcarbon.co", "carbon-verify.top"],
  ["PiggyVest", "piggyvest.com", "piggyvest-secure.xyz"],
  ["Cowrywise", "cowrywise.com", "cowrywise-alert.click"]
];
FINTECHS.forEach(([brand, real, fake], i) => {
  SCENARIOS.push(makeScenario(
    "fintech-pin", String(i + 1), "Text message", brand + " Support",
    "Confirm your PIN",
    brand + ": unusual sign in detected on your wallet. Confirm your PIN at " + fake + "/verify within one hour or your wallet will be frozen.",
    true,
    ["The link is not the real " + real + " address", "It asks for your PIN", "A frozen wallet threat rushes you"],
    "Read link names slowly. One changed character makes a fake page, and PINs are never confirmed on web pages.",
    "Medium"
  ));
  SCENARIOS.push(makeScenario(
    "fintech-code", String(i + 1), "Text message", brand,
    "Your one time code",
    "Your " + brand + " code is " + (314159 + i * 27183) % 900000 + ". It expires in ten minutes. Never share this code with anyone, including anyone claiming to be " + brand + " staff.",
    false,
    ["It warns you never to share the code", "It contains no link", "It asks you to do nothing except guard the code"],
    "A real code message protects the code. A scam asks you to reveal it.",
    "Medium"
  ));
});

const GRANTS = ["Federal Youth Grant", "National Empowerment Fund", "SME Support Grant", "Student Relief Fund",
  "Women Enterprise Grant", "Trader Support Scheme", "Graduate Startup Fund", "Community Development Grant"];
GRANTS.forEach((grant, i) => {
  SCENARIOS.push(makeScenario(
    "grant-fee", String(i + 1), "WhatsApp", "080" + (3 + i) + " 555 01" + (10 + i),
    grant + " winner",
    "CONGRATULATIONS! Your name was selected for the " + grant + " worth " + (500 + i * 100) + ",000 naira. Pay a processing fee of " +
      (4 + i) + ",000 naira today to claim your money.",
    true,
    ["Unexpected free money arrives by chat", "A fee is demanded before the prize", "A personal number speaks for a public programme"],
    "Paying a fee to release free money is the trap. The fee is the real target.",
    "Easy"
  ));
});

const COURIERS = ["DHL", "FedEx", "GIG Logistics", "Red Star Express", "UPS", "Speedaf", "Kwik Delivery", "Sendbox"];
COURIERS.forEach((courier, i) => {
  SCENARIOS.push(makeScenario(
    "delivery-fee", String(i + 1), "Text message", courier + " Notice",
    "Parcel waiting",
    "Your " + courier + " parcel could not be delivered. Pay a redelivery fee of " + (900 + i * 150) +
      " naira at parcel-track" + i + ".click/pay within twelve hours or it will be returned.",
    true,
    ["A small fee is used to harvest card details", "The link name is generic, not the courier address", "Twelve hours is pressure"],
    "Check parcels inside the shop or courier app you ordered from, never through a fee link.",
    "Medium"
  ));
  SCENARIOS.push(makeScenario(
    "delivery-update", String(i + 1), "Email", "tracking@" + courier.toLowerCase().replace(/[^a-z]/g, "") + ".example",
    "Your parcel is on its way",
    "Hello Paul, your parcel is on its way and should arrive on Thursday. You can follow it inside the app you ordered from. No payment is needed on delivery.",
    false,
    ["It matches an order you placed", "It asks for no payment", "Tracking stays inside the app you know"],
    "Real delivery updates report progress. They do not collect surprise fees.",
    "Easy"
  ));
});

const LENDERS = ["QuickLoan", "FastCash", "SwiftCredit", "LoanMart", "CashNow", "CreditHub", "MoneyBridge", "EasyLoan"];
LENDERS.forEach((lender, i) => {
  SCENARIOS.push(makeScenario(
    "loan-fee", String(i + 1), "Text message", lender,
    "Loan approved",
    "Your " + lender + " loan of " + (300 + i * 50) + ",000 naira is approved with no collateral. Claim it at bit.ly/claim" + i +
      " and pay the activation fee to receive your money today.",
    true,
    ["A shortened link hides the destination", "An activation fee is demanded first", "Easy money with no checks is the lure"],
    "Real lenders do not hide behind shortened links or demand fees before a loan.",
    "Easy"
  ));
});

const INVESTMENTS = ["Crypto Gains", "Forex Kings", "Double Returns", "Bitcoin Vault", "Trade Masters", "Wealth Circle", "Profit Room", "Coin Surge"];
INVESTMENTS.forEach((scheme, i) => {
  SCENARIOS.push(makeScenario(
    "investment-double", String(i + 1), "Telegram", scheme + " Admin",
    "Double your money",
    "Send " + (40 + i * 10) + ",000 naira today and receive double back within one hour. Our last group filled in minutes. Do not miss this round.",
    true,
    ["Guaranteed doubling cannot be promised honestly", "Urgency pushes a fast transfer", "Payments like this are hard to reverse"],
    "Any promise to double money quickly is a request to donate yours.",
    "Easy"
  ));
  SCENARIOS.push(makeScenario(
    "savings-interest", String(i + 1), "Bank app notice", "Your savings app",
    "Interest credited",
    "Hello Paul, interest of " + (1200 + i * 340) + " naira has been added to your savings. Your new balance and full history are inside the app.",
    false,
    ["It reports money added, not money demanded", "No link and no secret is requested", "History lives inside the official app"],
    "Real savings notices report growth calmly inside the app.",
    "Easy"
  ));
});

const JOBS = ["remote data entry role", "customer support role", "social media role", "virtual assistant role",
  "online tutoring role", "content writing role", "sales agent role", "research assistant role"];
JOBS.forEach((job, i) => {
  SCENARIOS.push(makeScenario(
    "job-fee", String(i + 1), "Email", "hr@talentbridge" + i + "-jobs.com",
    "You got the job",
    "Dear candidate, you have been selected for a " + job + " paying " + (350 + i * 25) +
      ",000 naira monthly. No interview is needed. Send a training fee of " + (15 + i * 2) + ",000 naira today so your work laptop can be shipped.",
    true,
    ["A job with no interview and a large salary", "A training fee is demanded before work begins", "The sender address is a look alike company name"],
    "Real employers interview you and pay you. They do not collect fees to release a laptop.",
    "Medium"
  ));
  SCENARIOS.push(makeScenario(
    "interview-invite", String(i + 1), "Email", "careers@company" + i + ".example",
    "Interview invitation",
    "Hello Paul, thank you for applying. Your interview for the " + job + " is on " +
      ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Monday", "Wednesday", "Friday"][i] +
      " at 10am. Please bring a valid identity card. Reply to this email if you need a new time.",
    false,
    ["It follows an application you made", "It gives ordinary instructions", "No fee, secret or link is demanded"],
    "Real invitations continue a process you started and ask for ordinary things.",
    "Medium"
  ));
});

const EXAMS = ["JAMB", "WAEC", "NECO", "NABTEB", "Post UTME", "JUPEB", "IJMB", "CBT screening"];
EXAMS.forEach((exam, i) => {
  SCENARIOS.push(makeScenario(
    "exam-upgrade", String(i + 1), "WhatsApp", exam + " Updates",
    "Result upgrade open",
    exam + " result upgrade is open for a limited time. Send your registration number and " + (12 + i * 2) +
      ",000 naira to upgrade your score before the portal closes tonight.",
    true,
    ["Score upgrade for cash is not a real service", "Payment is demanded through a chat", "The deadline tonight is pressure"],
    "Official bodies do not sell results or upgrades through WhatsApp chats.",
    "Easy"
  ));
  SCENARIOS.push(makeScenario(
    "exam-timetable", String(i + 1), "Email", "exams@university" + i + ".edu.ng",
    "Examination timetable published",
    "Dear Paul, the examination timetable has been published on the student portal you normally use. Please check your course dates there and report any clash to your department office.",
    false,
    ["It uses your name", "It points to the portal you already know", "No secret, fee or rush is demanded"],
    "Calm notices that send you to known channels are the shape of real messages.",
    "Easy"
  ));
});

const BOSSES = ["manager", "director", "supervisor", "team lead", "head of department", "chief executive", "project lead", "operations manager"];
BOSSES.forEach((boss, i) => {
  SCENARIOS.push(makeScenario(
    "boss-new-number", String(i + 1), "WhatsApp", "080" + (9 - i) + " 555 02" + (20 + i),
    "Urgent request",
    "Hello, this is your " + boss + ". I changed my number. Please transfer " + (25 + i * 5) +
      ",000 naira to a client account now and send the receipt here. Do not call my old line, I am in a meeting.",
    true,
    ["A new number claims authority", "Money is demanded at once", "It blocks the one check that would expose it, a call to the known number"],
    "Any new number asking for money must be verified through the old known number.",
    "Hard"
  ));
});

const RELATIVES = ["brother", "sister", "cousin", "uncle", "aunt", "nephew", "niece", "close friend"];
RELATIVES.forEach((relative, i) => {
  SCENARIOS.push(makeScenario(
    "family-emergency", String(i + 1), "WhatsApp", "080" + (6 + (i % 3)) + " 222 99" + (10 + i),
    "It is your " + relative,
    "It is me, your " + relative + ". My phone fell inside water and this is a borrowed number. I am stranded and need " +
      (20 + i * 5) + ",000 naira now. Please send it fast and do not call my old number, it is off.",
    true,
    ["A stranger number claims to be family", "The story blocks calling the known number", "Emotion and speed do the pushing"],
    "Family emergencies from new numbers must be verified through another known contact first.",
    "Hard"
  ));
});

const UTILITIES = ["electricity token", "water bill", "waste levy", "internet subscription", "cable subscription", "estate service charge", "gas refill", "solar subscription"];
UTILITIES.forEach((utility, i) => {
  SCENARIOS.push(makeScenario(
    "utility-discount", String(i + 1), "WhatsApp", "Promo Desk",
    "Half price " + utility,
    "Special offer today only. Get your " + utility + " at half price when you pay through this chat. Send " +
      (5 + i) + ",000 naira now and your receipt will follow immediately.",
    true,
    ["A deep discount arrives through a chat", "Payment goes to a stranger, not the provider", "Today only is pressure"],
    "Pay utilities through the provider app or known channels, never through a discount chat.",
    "Medium"
  ));
  SCENARIOS.push(makeScenario(
    "utility-bill", String(i + 1), "Email", "billing@provider" + i + ".example",
    "Your bill is ready",
    "Hello Paul, your " + utility + " bill for this month is ready inside the provider app. Sign in the way you normally do to view and pay it before the due date shown there.",
    false,
    ["It sends you to sign in the normal way", "No payment link is pushed at you", "The due date lives inside the official app"],
    "Real bills wait calmly inside official channels.",
    "Easy"
  ));
});

const NETWORKS = ["MTN", "Airtel", "Glo", "9mobile", "MTN", "Airtel", "Glo", "9mobile"];
NETWORKS.forEach((network, i) => {
  SCENARIOS.push(makeScenario(
    "sim-upgrade", String(i + 1), "Text message", network + " Care",
    "SIM upgrade required",
    "Your " + network + " line will be blocked tonight. Complete your SIM upgrade now at " +
      network.toLowerCase() + "-upgrade" + i + ".xyz and enter your NIN and one time code.",
    true,
    ["A block tonight is pressure", "The link is not the network address", "NIN plus a code is identity material"],
    "SIM and NIN matters are handled in official apps and service centres, never through random links.",
    "Medium"
  ));
  SCENARIOS.push(makeScenario(
    "data-balance", String(i + 1), "Text message", network,
    "Data balance",
    "Your " + network + " data balance is " + (1 + i) + "." + (i % 9) + " GB, valid until Sunday. Dial the usual code on your phone to check again or buy more through your normal channel.",
    false,
    ["It only reports information", "It contains no link", "It points to the usual code you already know"],
    "Information only messages with no link and no request are usually safe.",
    "Easy"
  ));
});

const GIVEAWAYS = ["phone giveaway", "car giveaway", "cash giveaway", "laptop giveaway", "scholarship draw", "anniversary draw", "customer reward draw", "festive giveaway"];
GIVEAWAYS.forEach((giveaway, i) => {
  SCENARIOS.push(makeScenario(
    "giveaway-fee", String(i + 1), "Instagram message", "promo.page" + i,
    "You won",
    "Congratulations, you won our " + giveaway + ". To claim your prize, pay a delivery fee of " + (6 + i) +
      ",000 naira within two hours or another winner will be chosen.",
    true,
    ["A prize arrives from a page you may not follow", "A fee is demanded before the prize", "Two hours is pressure"],
    "Real giveaways can be verified on official pages and do not collect fees by message.",
    "Easy"
  ));
});

const REFUNDS = ["tax refund", "VAT refund", "customs refund", "bank charge refund", "tuition refund", "flight refund", "hotel refund", "subscription refund"];
REFUNDS.forEach((refund, i) => {
  SCENARIOS.push(makeScenario(
    "refund-link", String(i + 1), "Email", "refunds@claims" + i + "-desk.com",
    "Your " + refund + " is ready",
    "Dear customer, your " + refund + " of " + (85 + i * 20) + ",000 naira is ready. Enter your card number and PIN at refund-claim" + i +
      ".xyz to receive it today.",
    true,
    ["A refund asks for full card details and PIN", "The sender address is a look alike claims desk", "Today is pressure"],
    "Refunds return through the channel you paid with. They never need your PIN.",
    "Medium"
  ));
  SCENARIOS.push(makeScenario(
    "receipt-notice", String(i + 1), "Email", "receipts@service" + i + ".example",
    "Payment receipt",
    "Hello Paul, thank you for your payment. Your receipt is attached to your account history inside the app, and this email is only your copy for records. No action is needed.",
    false,
    ["It matches a payment you made", "It asks for no action", "Records live inside the official app"],
    "Receipts document the past. They do not demand secrets or new payments.",
    "Easy"
  ));
});

const SCHOOLS = ["registrar", "bursary", "library", "department office", "student affairs", "examinations office", "hostel office", "clinic"];
SCHOOLS.forEach((office, i) => {
  SCENARIOS.push(makeScenario(
    "school-notice", String(i + 1), "Email", office.replace(/ /g, "") + "@university.edu.ng",
    "Notice from the " + office,
    "Dear Paul, this is a notice from the " + office + ". Please check the student portal you normally use for details, or visit the office during work hours if you need help.",
    false,
    ["It uses your name", "It points to known channels", "No secret, fee or rush is demanded"],
    "Real school notices send you to known portals and offices.",
    "Easy"
  ));
  SCENARIOS.push(makeScenario(
    "school-fee-scam", String(i + 1), "WhatsApp", "School Fees Desk",
    "Pay fees here and save",
    "Pay your school fees through this chat today and get a discount. Send " + (60 + i * 10) +
      ",000 naira to the account I will give you, and your portal will be updated within one hour.",
    true,
    ["Fees are collected through a chat instead of the portal", "A discount lures you away from official channels", "A personal account is waiting for the money"],
    "School fees belong on the official portal with a receipt you can verify.",
    "Medium"
  ));
});

const APPOINTMENTS = ["dentist", "clinic", "barber", "tailor", "mechanic", "optician", "physiotherapist", "salon"];
APPOINTMENTS.forEach((place, i) => {
  SCENARIOS.push(makeScenario(
    "appointment-reminder", String(i + 1), "Text message", place[0].toUpperCase() + place.slice(1) + " Booking",
    "Appointment reminder",
    "Hello Paul, this is a reminder of your " + place + " appointment tomorrow at " + (9 + i) +
      "am. Reply to this message if you need to move it. No payment is needed before your visit.",
    false,
    ["It matches a booking you made", "It asks only for a reply", "No link, secret or advance fee appears"],
    "Real reminders protect your time. They do not harvest payment details.",
    "Easy"
  ));
});

const SECURITY_NOTICES = ["password", "PIN", "login device", "recovery email", "two step setting", "card limit", "transfer limit", "profile photo"];
SECURITY_NOTICES.forEach((item, i) => {
  SCENARIOS.push(makeScenario(
    "security-change", String(i + 1), "Email", "security@service" + i + ".example",
    "Your " + item + " was changed",
    "Hello Paul, your " + item + " was changed a few minutes ago. If this was you, no action is needed. If it was not you, open the app yourself and use the help section at once.",
    false,
    ["It reports a change and tells you how to react", "It sends you into the app yourself", "It contains no link asking for secrets"],
    "Real security notices push you toward official channels, not toward links.",
    "Hard"
  ));
  SCENARIOS.push(makeScenario(
    "whatsapp-code-request", String(i + 1), "WhatsApp", "080" + (4 + (i % 4)) + " 777 03" + (30 + i),
    "Help me recover my account",
    "Hi, it is your friend. I mistakenly sent my WhatsApp code to your number. Please read the six digit code that just entered your phone so I can recover my account.",
    true,
    ["The code on your phone belongs to your account, not a friend account", "A stranger number tells the story", "Helpfulness is being used as the lever"],
    "Never read out a code that entered your phone. It is the key to your own account.",
    "Hard"
  ));
});

const LANDLORDS = ["Jos", "Abuja", "Lagos", "Ibadan", "Enugu", "Kaduna", "Benin City", "Port Harcourt"];
LANDLORDS.forEach((city, i) => {
  SCENARIOS.push(makeScenario(
    "rent-agent", String(i + 1), "WhatsApp", "Property Agent",
    "Fine apartment in " + city,
    "The flat in " + city + " is still available but three people are coming today. Send the full rent of " +
      (450 + i * 75) + ",000 naira now to hold it, and I will send the address after payment.",
    true,
    ["Full rent is demanded before you see the flat", "The address is withheld until payment", "Other buyers are invented to rush you"],
    "Never pay rent for a home you have not inspected, with documents you have not verified.",
    "Medium"
  ));
  SCENARIOS.push(makeScenario(
    "rent-reminder", String(i + 1), "Email", "agent@properties" + i + ".example",
    "Rent renewal reminder",
    "Hello Paul, your rent renewal for the " + city + " flat is due next month. The amount and payment details are in your tenancy agreement. Please confirm with the office before paying, as usual.",
    false,
    ["It refers to an agreement you already hold", "It gives you a month, not minutes", "It tells you to confirm before paying"],
    "Real renewal notices respect the agreement and invite confirmation.",
    "Medium"
  ));
});

const DIFFICULTY = {
  "fake-gtbank-block": "Easy",
  "safe-transfer-alert": "Easy",
  "fake-grant-fee": "Easy",
  "safe-otp-warning": "Medium",
  "fake-opay-pin": "Medium",
  "fake-jamb-result": "Easy",
  "safe-school-notice": "Easy",
  "fake-delivery-fee": "Medium",
  "fake-boss-whatsapp": "Hard",
  "safe-meeting-invite": "Easy",
  "fake-loan-approval": "Easy",
  "fake-crypto-double": "Easy",
  "safe-mtn-balance": "Easy",
  "fake-payroll-email": "Hard",
  "fake-scholarship-fee": "Medium",
  "safe-bank-statement": "Hard",
  "fake-pos-reversal": "Hard",
  "safe-pos-receipt": "Easy",
  "fake-job-offer": "Medium",
  "safe-interview-invite": "Medium",
  "fake-bvn-linking": "Medium",
  "fake-rent-agent": "Medium",
  "safe-nysc-notice": "Medium",
  "fake-family-emergency": "Hard"
};

function publicScenario(scenario) {
  return {
    id: scenario.id,
    channel: scenario.channel,
    sender: scenario.sender,
    title: scenario.title,
    body: scenario.body,
    difficulty: scenario.difficulty || DIFFICULTY[scenario.id] || "Medium",
    category: categoryFor(scenario)
  };
}

function pickScenarios(scenarios, count, random) {
  const rand = typeof random === "function" ? random : Math.random;
  const pool = scenarios.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const target = Math.min(count, pool.length);
  const scamTarget = Math.ceil(target / 2);
  const picked = [];
  const usedFamilies = new Set();
  let scams = 0;

  for (const scenario of pool) {
    if (picked.length >= target) break;
    const family = scenario.family || scenario.id;
    if (usedFamilies.has(family)) continue;
    if (scenario.isScam && scams >= scamTarget) continue;
    if (!scenario.isScam && picked.length - scams >= target - scamTarget) continue;
    picked.push(scenario);
    usedFamilies.add(family);
    if (scenario.isScam) scams += 1;
  }
  for (const scenario of pool) {
    if (picked.length >= target) break;
    const family = scenario.family || scenario.id;
    if (usedFamilies.has(family) || picked.includes(scenario)) continue;
    picked.push(scenario);
    usedFamilies.add(family);
  }
  for (const scenario of pool) {
    if (picked.length >= target) break;
    if (!picked.includes(scenario)) picked.push(scenario);
  }
  return picked;
}


const DANGER_WORDS = ["otp", "pin", "bvn", "nin", "fee", "urgent", "immediately", "today",
  "tonight", "now", "password", "code", "transfer", "pay", "claim", "winner", "congratulations"];

function categoryFor(scenario) {
  const key = (scenario.family || scenario.id || "").toLowerCase();
  if (/bank|fintech|pos|payroll|refund|loan/.test(key)) return "Banking and money";
  if (/grant|job|scholarship|interview|giveaway/.test(key)) return "Jobs and grants";
  if (/family|boss|whatsapp-code/.test(key)) return "Family and emergency";
  if (/exam|school|jamb|nysc|sim|bvn/.test(key)) return "Government and school";
  if (/crypto|investment|savings/.test(key)) return "Crypto and investment";
  if (/delivery/.test(key)) return "Delivery";
  if (/rent/.test(key)) return "Rent and property";
  return "Everyday notices";
}

function markedBonus(scenario, markedWords) {
  if (!Array.isArray(markedWords) || !markedWords.length) return { bonus: 0, found: 0 };
  const body = scenario.body.toLowerCase();
  const present = DANGER_WORDS.filter((word) => new RegExp("\\b" + word + "\\b").test(body));
  const marked = new Set(markedWords.map((w) => String(w).toLowerCase().replace(/[^a-z]/g, "")));
  const found = present.filter((word) => marked.has(word)).length;
  return { bonus: Math.min(30, found * 10), found };
}

function scoreAnswer(scenario, answer, streakBefore) {
  const secondsLeft = Math.max(0, Math.min(20, Number(answer.secondsLeft) || 0));
  const base = 100 + Math.round(secondsLeft * 2);
  let outcome = "wrong";
  let points = 0;
  if (answer.verdict === "suspicious") {
    outcome = "partial";
    points = scenario.isScam ? Math.round(base * 0.6) : 30;
  } else if ((answer.verdict === "scam") === scenario.isScam) {
    outcome = "correct";
    points = base + (streakBefore + 1 >= 3 ? 25 : 0);
  }
  let actionBonus = 0;
  if ((scenario.isScam && answer.action === "report") ||
      (!scenario.isScam && answer.action === "reply")) {
    actionBonus = 15;
  }
  const marked = markedBonus(scenario, answer.markedWords);
  points += actionBonus + marked.bonus;
  return { outcome, correct: outcome === "correct", points, actionBonus, markedBonus: marked.bonus, markedFound: marked.found };
}

function seededRandom(seedText) {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return function () {
    state = (state + 0x6d2b79f5) >>> 0;
    let z = state;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

function pickForMode(scenarios, mode, category, dateKey) {
  let pool = scenarios;
  if (category) {
    const filtered = pool.filter((s) => categoryFor(s) === category);
    if (filtered.length >= 5) pool = filtered;
  }
  if (mode === "deep") {
    const harder = pool.filter((s) => (s.difficulty || DIFFICULTY[s.id] || "Medium") !== "Easy");
    return { picked: pickScenarios(harder.length >= 20 ? harder : pool, 20), secondsPerRound: 20 };
  }
  if (mode === "boss") {
    const hard = pool.filter((s) => (s.difficulty || DIFFICULTY[s.id]) === "Hard");
    return { picked: pickScenarios(hard.length >= 5 ? hard : pool, 5), secondsPerRound: 30 };
  }
  if (mode === "daily") {
    return { picked: pickScenarios(pool, 10, seededRandom("daily-" + (dateKey || ""))), secondsPerRound: 20 };
  }
  if (mode === "drill") {
    return { picked: pickScenarios(pool, 5), secondsPerRound: 20 };
  }
  return { picked: pickScenarios(pool, 10), secondsPerRound: 20 };
}

function gradeAnswers(scenarios, answers) {
  const byId = new Map(scenarios.map((s) => [s.id, s]));
  let score = 0;
  let correct = 0;
  let streak = 0;
  let bestStreak = 0;
  const breakdown = [];

  for (const answer of answers || []) {
    const scenario = byId.get(answer.id);
    if (!scenario) continue;
    const scored = scoreAnswer(scenario, answer, streak);
    if (scored.correct) {
      correct += 1;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
    } else if (scored.outcome === "partial" && scenario.isScam) {
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
    } else {
      streak = 0;
    }
    score += scored.points;
    breakdown.push({
      id: scenario.id,
      title: scenario.title,
      category: categoryFor(scenario),
      correct: scored.correct,
      outcome: scored.outcome,
      wasScam: scenario.isScam,
      points: scored.points,
      flags: scenario.flags,
      lesson: scenario.lesson
    });
  }

  const total = breakdown.length;
  const ratio = total ? correct / total : 0;
  let grade = "Keep practising";
  if (ratio >= 0.9) grade = "Scam Spotter";
  else if (ratio >= 0.7) grade = "Sharp Eye";
  else if (ratio >= 0.5) grade = "Getting Safer";

  return { score, correct, total, bestStreak, grade, breakdown };
}

module.exports = { SCENARIOS, DANGER_WORDS, categoryFor, scoreAnswer, pickForMode, publicScenario, pickScenarios, gradeAnswers };
