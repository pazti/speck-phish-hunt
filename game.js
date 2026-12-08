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
  }
];

function publicScenario(scenario) {
  return {
    id: scenario.id,
    channel: scenario.channel,
    sender: scenario.sender,
    title: scenario.title,
    body: scenario.body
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
