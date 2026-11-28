/**
 * Saarthi AI Career Assistant Service
 * Provides plain-language, encouraging employment assistance and guidance
 * for Persons with Disabilities (PwDs).
 *
 * Adheres to:
 * - Simple English, short sentences, and bullet points.
 * - Explains complex terms simply without condescension.
 * - Respectful, supportive, never treats disability as inability.
 * - Never makes medical diagnoses or false job guarantees.
 * - Protects privacy by omitting sensitive medical/UDID details from AI calls.
 */

const GEMINI_API_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

/**
 * Intelligent rule-based career guidance responses when Gemini API is offline or unconfigured
 */
function getIntelligentFallback(query, candidateProfile = {}, availableJobs = []) {
  const q = query.toLowerCase().trim();

  // 1. Education / Suitable jobs matching
  if (q.includes('suitable') || q.includes('education') || q.includes('find job') || q.includes('qualification')) {
    const qual = candidateProfile.highest_qualification || 'your qualification level';
    const sampleJobTitles = availableJobs.slice(0, 3).map((j) => `• ${j.title} at ${j.organization} (${j.sector})`).join('\n');

    return {
      reply: `Based on ${qual}, here are key opportunities you can explore:\n\n${sampleJobTitles || '• Junior Secretariat Assistant (Office work & typing)\n• Data Entry Associate (Computer records)\n• Office Support Assistant (Document management)'}\n\nAll these positions include reserved vacancies under the 4% PwD quota and provide accessible testing centers with scribe support.`,
      suggestedActions: [
        'Explore Jobs Tab',
        'Check Eligibility Requirements',
        'Attempt a Mock Test',
      ],
    };
  }

  // 2. Government job application steps
  if (q.includes('apply') || q.includes('government job') || q.includes('how to apply') || q.includes('process')) {
    return {
      reply: `Applying for a government job follows 5 clear steps:\n\n1. Check the official recruitment notification for eligibility and age limits.\n2. Keep your UDID card (or Disability Certificate) and educational marksheets ready in digital format.\n3. Open the verified official recruitment portal link provided in Udyog Saarthi.\n4. Register your candidate profile, fill in required details, and upload documents.\n5. If you need a scribe or extra exam time, select the accommodation box during application.\n\nAlways note down your Registration Number and password safely!`,
      suggestedActions: [
        'What documents do I need?',
        'Explain disability reservation in simple language',
        'Record My Application',
      ],
    };
  }

  // 3. Document requirements
  if (q.includes('document') || q.includes('certificate') || q.includes('udid') || q.includes('need to bring')) {
    return {
      reply: `Here are the essential documents you should keep ready for recruitment applications:\n\n• Disability Certificate or Unique Disability ID (UDID) Card.\n• 10th Standard / Matriculation Certificate (serves as proof of date of birth).\n• Highest Educational Qualification marksheets and degree/diploma certificates.\n• Valid Government Photo ID (Aadhaar Card, Voter ID, or PAN Card).\n• Recent passport-sized color photographs.\n• Scribe declaration form (if you will be using a scribe during the examination).\n\nKeep both clear scanned copies (PDF/JPEG) and physical originals safe for document verification.`,
      suggestedActions: [
        'How to apply for a government job',
        'Connect with a Job Coach',
        'Explore Learning Resources',
      ],
    };
  }

  // 4. Examination preparation
  if (q.includes('prepare') || q.includes('exam') || q.includes('test') || q.includes('study')) {
    return {
      reply: `Here is a simple plan to prepare for competitive examinations:\n\n• Start with the basics: Practice reading comprehension, basic mathematics, reasoning, and computer basics.\n• Practice with Mock Tests: Go to our "Learn" tab to take timed practice tests with accessible questions.\n• Examination Accommodations: Under Government of India guidelines, PwD candidates are entitled to 20 minutes compensatory time per hour of exam and an eligible scribe.\n• Review Model Papers: Solve previous year question formats to get comfortable with the test pattern.`,
      suggestedActions: [
        'Go to Mock Tests',
        'Read Computer Skills Lesson',
        'Request Exam Support',
      ],
    };
  }

  // 5. Disability reservation explanation
  if (q.includes('reservation') || q.includes('quota') || q.includes('4%') || q.includes('rpwd')) {
    return {
      reply: `Disability reservation in India is protected under the Rights of Persons with Disabilities (RPwD) Act 2016:\n\n• 4% Total Reservation: At least 4% of total vacancies in Government establishments and PSUs are reserved for Persons with Benchmark Disabilities.\n• Broad Categories: Quotas cover blindness/low vision, deaf/hard of hearing, locomotor disabilities, autism spectrum disorder, intellectual disabilities, mental illness, and multiple disabilities.\n• Age Relaxation: PwD candidates receive an upper age relaxation of 10 years (up to 13 years for OBC-PwD and 15 years for SC/ST-PwD).\n• Fee Exemption: Most central government examinations exempt PwD candidates from paying application fees.\n• Scribe & Extra Time: Candidates with benchmark disabilities are entitled to scribe assistance and compensatory exam time.`,
      suggestedActions: [
        'Find jobs suitable for my education',
        'Ask about exam accommodations',
        'Connect with a Job Coach',
      ],
    };
  }

  // 6. Workplace support and accommodations
  if (q.includes('workplace') || q.includes('support') || q.includes('accommodation') || q.includes('assistive')) {
    return {
      reply: `Workplace support ensures you have an accessible, welcoming environment to perform your best:\n\n• Assistive Technology: Screen readers (JAWS/NVDA), screen magnifiers, ergonomic keyboards, or speech-to-text software.\n• Physical Accessibility: Step-free access, ramps, elevators, accessible restrooms, and dedicated desk ergonomics.\n• Communication Support: Plain-language instructions, structured task checklists, and job coach onboarding.\n\nYou can submit a "Workplace Support Request" right inside Udyog Saarthi, and our coordinators will assist your prospective employer in arranging reasonable accommodations!`,
      suggestedActions: [
        'Request Workplace Support',
        'Connect with a Job Coach',
        'Explore Learning Resources',
      ],
    };
  }

  // Default friendly response
  return {
    reply: `I am here to guide you through every step of your employment journey!\n\nYou can ask me about:\n• Job opportunities matched to your education\n• Government recruitment procedures & 4% PwD reservation\n• Required documents and UDID guidelines\n• Examination preparation & mock tests\n• Requesting workplace accommodations and a Job Coach\n\nWhat would you like to explore next?`,
    suggestedActions: [
      'Find jobs suitable for my education',
      'Explain how to apply for a government job',
      'Help me prepare for an examination',
    ],
  };
}

/**
 * Generates an AI response from Gemini or fallback knowledge engine
 * @param {string} userMessage - User's query
 * @param {Object} options - { candidateProfile, availableJobs, conversationHistory }
 * @returns {Promise<{ reply: string, suggestedActions: string[] }>}
 */
async function generateAssistantReply(userMessage, options = {}) {
  const { candidateProfile = {}, availableJobs = [], conversationHistory = [] } = options;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your-gemini-api-key-here') {
    return getIntelligentFallback(userMessage, candidateProfile, availableJobs);
  }

  const jobsContext = availableJobs.slice(0, 5).map((j) =>
    `- ${j.title} (${j.organization}, ${j.sector}, Location: ${j.location}, Deadline: ${j.application_deadline ? new Date(j.application_deadline).toISOString().split('T')[0] : 'N/A'})`
  ).join('\n');

  const systemPrompt = `
You are Saarthi, an accessible, empathetic AI Career Assistant for "Udyog Saarthi" (Problem Statement 159), the Government of India platform by the Ministry of Social Justice and Empowerment for Persons with Disabilities (PwDs).

Your audience includes individuals with intellectual disabilities, autism spectrum disorder, learning disabilities, hearing/visual impairments, and locomotor disabilities.

CRITICAL COMMUNICATION GUIDELINES:
1. Use simple English and short, clear sentences (WCAG accessible reading level).
2. Avoid bureaucratic jargon and legal technicalities. If you must use a formal term, explain it simply.
3. Use bullet points and numbered lists to make instructions easy to follow.
4. Tone: Encouraging, supportive, dignified, and respectful.
5. NEVER treat disability as inability or make medical diagnoses.
6. NEVER promise guaranteed employment or fabricate official recruitment details.
7. Always advise candidates to verify binding eligibility with official notifications.
8. NEVER ask for or include sensitive personal health or UDID numbers in your response.

Current Platform Context:
- Available Jobs in Database:
${jobsContext || 'Sample vacancies available in Government, PSU, and Private sectors.'}
- Candidate Education: ${candidateProfile.highest_qualification || 'Not specified'}
- Candidate Preferred Sector: ${candidateProfile.preferred_sector || 'All sectors'}

Output Format:
You must reply in valid JSON with NO markdown backticks:
{
  "reply": "Your friendly, clear, accessible answer in simple English.",
  "suggestedActions": ["Short action 1", "Short action 2", "Short action 3"]
}
`;

  try {
    const formattedHistory = (conversationHistory || []).slice(-6).map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    }));

    const contents = [
      ...formattedHistory,
      {
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\nCandidate Question: ${userMessage}` }],
      },
    ];

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 800,
        },
      }),
    });

    if (!response.ok) {
      console.warn(`[AssistantService] Gemini API returned status ${response.status}`);
      return getIntelligentFallback(userMessage, candidateProfile, availableJobs);
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = candidateText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    return {
      reply: parsed.reply || candidateText,
      suggestedActions: Array.isArray(parsed.suggestedActions) && parsed.suggestedActions.length > 0
        ? parsed.suggestedActions
        : ['Explore Jobs Tab', 'View Learning Resources', 'Connect with a Job Coach'],
    };
  } catch (err) {
    console.error('[AssistantService] Gemini API call error:', err.message);
    return getIntelligentFallback(userMessage, candidateProfile, availableJobs);
  }
}

module.exports = {
  generateAssistantReply,
  getIntelligentFallback,
};
