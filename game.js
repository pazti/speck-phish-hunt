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
    difficulty: DIFFICULTY[scenario.id] || "Medium"
  };
}

function pickScenarios(scenarios, count, random) {
  const rand = typeof random === "function" ? random : Math.random;
  const pool = scenarios.slice();
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, Math.min(count, pool.length));
  const scams = picked.filter((s) => s.isScam).length;
  if (picked.length >= 4 && (scams === 0 || scams === picked.length)) {
    const wanted = scams === 0;
    const swap = pool.find((s) => s.isScam === wanted && !picked.includes(s));
    if (swap) picked[picked.length - 1] = swap;
  }
  return picked;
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
    const saidScam = answer.verdict === "scam";
    const right = saidScam === scenario.isScam;
    const secondsLeft = Math.max(0, Math.min(20, Number(answer.secondsLeft) || 0));
    let points = 0;
    if (right) {
      correct += 1;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      points = 100 + Math.round(secondsLeft * 2) + (streak >= 3 ? 25 : 0);
      score += points;
    } else {
      streak = 0;
    }
    breakdown.push({
      id: scenario.id,
      title: scenario.title,
      correct: right,
      wasScam: scenario.isScam,
      points,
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

module.exports = { SCENARIOS, publicScenario, pickScenarios, gradeAnswers };
