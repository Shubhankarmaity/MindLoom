import { PsychologyCategory, Questionnaire, Question } from '../../models';
import { logger } from '../../shared';

interface RawJsonQuestion {
  id: number;
  section: string;
  question: string;
  options: string[];
  kind?: 'experience' | 'enjoyment' | 'safety';
}

const NON_SCORED_LABELS = new Set([
  'I’m not sure',
  "I'm not sure",
  'Prefer not to answer',
  'Not applicable',
  'I had no new tasks or responsibilities',
  'I had no work to do',
  'I did not study',
  'I had no schoolwork or coursework',
  'My work is not graded',
  'I had no exams coming up',
  'I had no essays or assignments',
  'I had no scheduled classes',
  'I did not need technology for my studies',
  'I did not have a job',
  'I had no study commitments',
  'No small problems came up',
  'I did not need to follow any instructions',
  'No situations like this came up',
  'I did not feel down',
  'Nobody tried to support me when I felt down',
  'I did not compare myself with others',
  'I cannot identify any activities I used to enjoy',
  'I had no opportunity for contact',
  'I did not try any of these or similar activities',
  'I did not need help',
  'I needed help but had nobody to ask',
  'I normally receive assistance and cannot compare',
  'I had no opportunity to interact with them',
  'I do not have close friends',
  'I did not face a difficult situation',
  'I had no occasion to make plans',
  'I did not feel low',
  'I had no urgent work',
]);

function mapQuestionOptions(q: RawJsonQuestion): { label: string; value: number }[] {
  if (!q.kind) {
    // Demographic / About you questions are non-scored
    return q.options.map((label) => ({ label, value: 0 }));
  }

  if (q.kind === 'safety') {
    return q.options.map((label) => {
      if (label.startsWith('No,')) return { label, value: 0 };
      if (label.includes('right now')) return { label, value: 4 };
      if (label.includes('not right now') || label.includes('stay safe')) return { label, value: 3 };
      if (label.includes('unsure whether I have had')) return { label, value: 1 };
      return { label, value: 0 };
    });
  }

  // Experience & enjoyment questions: assign 0..4 across the primary ordered options
  let scoreIdx = 0;
  return q.options.map((label) => {
    if (NON_SCORED_LABELS.has(label)) {
      return { label, value: 0 };
    }
    const val = Math.min(4, scoreIdx);
    scoreIdx += 1;
    return { label, value: val };
  });
}

export const STUDENT_MENTAL_HEALTH_V2_QUESTIONS: RawJsonQuestion[] = [
  { id: 1, section: 'About you', question: 'Which programme are you enrolled in?', options: ['School', 'Diploma or certificate', 'Bachelor’s', 'Master’s', 'Doctorate', 'Other', 'Currently not enrolled', 'Prefer not to answer'] },
  { id: 2, section: 'About you', question: 'How long have you been in this programme?', options: ['Under 1 year', '1 to under 2 years', '2 to under 3 years', '3 to under 4 years', '4 to under 5 years', '5 to under 6 years', '6 years or more', 'Not applicable', 'Prefer not to answer'] },
  { id: 3, section: 'About you', question: 'What is your gender?', options: ['Woman', 'Man', 'Non-binary', 'Another identity', 'Prefer not to answer'] },
  { id: 4, section: 'About you', question: 'What is your marital status?', options: ['Never married', 'Married', 'Separated', 'Divorced', 'Widowed', 'Other', 'Prefer not to answer'] },
  { id: 5, section: 'About you', question: 'What is your main source of financial support?', options: ['Family or partner', 'Earnings or savings', 'Scholarship or grant', 'Loan', 'Several sources equally', 'No regular support', 'Other', 'Prefer not to answer'] },
  { id: 6, section: 'About you', question: 'Which field best fits your studies?', options: ['Engineering or computing', 'Natural sciences or maths', 'Arts or humanities', 'Social sciences', 'Commerce or management', 'Health sciences', 'Law', 'Other or interdisciplinary', 'Undecided', 'Not currently studying', 'Prefer not to answer'] },
  { id: 7, section: 'About you', question: 'Where do you usually live?', options: ['With family or partner', 'Hostel or campus housing', 'Shared accommodation off campus', 'Alone off campus', 'Temporary or unstable housing', 'Other', 'Prefer not to answer'] },
  { id: 8, section: 'About you', question: 'What is your age group?', options: ['Under 18', '18–20', '21–23', '24–26', '27–30', '31 or older', 'Prefer not to answer'] },
  { id: 9, section: 'About you', question: 'Has anyone in your family been diagnosed with depression or another mental health condition?', options: ['Yes', 'No', 'I don’t know', 'Prefer not to answer'] },
  { id: 10, section: 'About you', question: 'Has a healthcare professional ever diagnosed you with depression?', options: ['Yes', 'No', 'Unsure', 'Prefer not to answer'] },

  // Section 2: Stress-Related Conditions (11-25)
  { id: 11, section: 'Study and stress', question: 'Are you stressed about your financial situation (e.g., tuition, bills)?', options: ['No financial stress', 'A little financial stress', 'Moderate financial stress', 'A lot of financial stress', 'Overwhelming financial stress', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 12, section: 'Study and stress', question: "Do you feel pressure to meet others' or your own expectations?", options: ['No pressure', 'A little pressure', 'Moderate pressure', 'Strong pressure', 'Overwhelming pressure', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 13, section: 'Study and stress', question: 'Do new tasks or responsibilities make you feel stressed?', options: ['No stress from new tasks', 'Slight stress', 'Moderate stress', 'Severe stress', 'Overwhelming stress', 'I had no new tasks or responsibilities', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 14, section: 'Study and stress', question: 'Do you feel overwhelmed by how much work you have?', options: ['I felt able to manage my workload', 'I felt slightly overwhelmed', 'Moderately overwhelmed', 'Very overwhelmed', 'Completely overwhelmed', 'I had no work to do', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 15, section: 'Study and stress', question: 'Do you feel very tired or worn out because of your studies?', options: ['Studying did not tire me', 'A little tired', 'Moderately tired', 'Very tired', 'Completely exhausted', 'I did not study', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 16, section: 'Study and stress', question: 'Have you lost interest in your schoolwork?', options: ['I am more interested than before', 'My interest is unchanged', 'I have lost a little interest', 'I have lost most of my interest', 'I have lost all interest', 'I had no schoolwork or coursework', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 17, section: 'Study and stress', question: 'Do you feel worried about getting lower grades?', options: ['Not worried about grades', 'A little worried', 'Moderately worried', 'Very worried', 'Extremely worried', 'My work is not graded', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 18, section: 'Study and stress', question: 'Do you feel stressed about upcoming exams?', options: ['Not stressed about exams', 'Slightly stressed', 'Moderately stressed', 'Very stressed', 'Extremely stressed', 'I had no exams coming up', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 19, section: 'Study and stress', question: 'Do you feel there are too many essays or assignments to handle?', options: ['The amount was manageable', 'A little more than I could handle', 'Moderately more than I could handle', 'Far more than I could handle', 'I could not manage the workload at all', 'I had no essays or assignments', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 20, section: 'Study and stress', question: 'Do you stay up late at night to study?', options: ['I never stayed up late to study', '1–2 nights', '3–5 nights', '6–9 nights', '10–13 nights', 'All 14 nights', 'I did not study', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 21, section: 'Study and stress', question: 'Have you missed classes because of stress or feeling too tired?', options: ['I missed no classes for these reasons', '1 class', '2–3 classes', '4–5 classes', '6 or more classes', 'I had no scheduled classes', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 22, section: 'Study and stress', question: "Do you feel stressed because you don't get enough breaks or vacations?", options: ['I had enough time off', 'I had too few breaks but felt no stress about it', 'Too few breaks caused slight stress', 'Too few breaks caused moderate stress', 'Too few breaks caused severe stress', 'Too few breaks caused overwhelming stress', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 23, section: 'Study and stress', question: 'Do technical problems disrupt your studies?', options: ['No technical problems', 'Problems occurred but did not interrupt my studies', 'Brief interruptions with little time lost', 'I lost a noticeable amount of study time', 'I could not finish some planned work', 'I could not study at all because of technical problems', 'I did not need technology for my studies', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 24, section: 'Study and stress', question: 'Does your job interfere with your studies?', options: ['I did not have a job', 'My job did not interfere', 'I had to adjust my study schedule but kept up', 'I fell slightly behind because of work', 'I fell far behind because of work', 'My job left me unable to study', 'I had no study commitments', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 25, section: 'Study and stress', question: 'Do you find it hard to relax after studying?', options: ['I relaxed easily', 'It took a little effort to relax', 'It took moderate effort', 'It was very hard to relax', 'I could not relax at all', 'I did not study', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },

  // Section 3: Anxiety Disorders (26-41)
  { id: 26, section: 'Worry, attention and physical sensations', question: 'Have you been feeling anxious or worried?', options: ['Not anxious or worried', 'Slightly anxious or worried', 'Moderately anxious or worried', 'Very anxious or worried', 'Extremely anxious or worried', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 27, section: 'Worry, attention and physical sensations', question: 'Do you feel easily irritated or annoyed?', options: ['I did not feel irritated', 'It took a lot to irritate me', 'I got irritated fairly easily', 'I got irritated very easily', 'Even the smallest things irritated me', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 28, section: 'Worry, attention and physical sensations', question: 'Do you feel anger building inside you?', options: ['I felt no anger building up', 'I felt a little anger building up', 'I felt moderate anger building up', 'I felt strong anger building up', 'The anger felt overwhelming', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 29, section: 'Worry, attention and physical sensations', question: 'Do you fear disappointing the people around you?', options: ['No fear of disappointing others', 'Slight fear', 'Moderate fear', 'Strong fear', 'Overwhelming fear', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 30, section: 'Worry, attention and physical sensations', question: 'Is it hard for you to pay attention?', options: ['I could pay attention easily', 'I had a little difficulty paying attention', 'I had moderate difficulty paying attention', 'I had great difficulty paying attention', 'I could not pay attention at all', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 31, section: 'Worry, attention and physical sensations', question: 'Do you find it hard to make choices?', options: ['I made choices easily', 'I had a little difficulty deciding', 'I had moderate difficulty deciding', 'Even simple choices were very difficult', 'I could not make decisions at all', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 32, section: 'Worry, attention and physical sensations', question: 'Is it hard for you to think clearly?', options: ['I could think clearly', 'Thinking clearly was slightly difficult', 'Moderately difficult', 'Very difficult', 'I could not think clearly at all', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 33, section: 'Worry, attention and physical sensations', question: 'Is it hard for you to stay focused?', options: ['I could stay focused as long as needed', 'I occasionally lost focus', 'I often lost focus but could return to the task', 'I could stay focused only briefly', 'I could not stay focused at all', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 34, section: 'Worry, attention and physical sensations', question: 'Do you think too much about small problems?', options: ['I did not dwell on small problems', 'I thought about them briefly and moved on', 'I kept coming back to them but could shift my attention', 'I found it very hard to stop thinking about them', 'I could not stop thinking about them', 'No small problems came up', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 35, section: 'Worry, attention and physical sensations', question: 'Is it hard for you to follow steps or directions?', options: ['I followed instructions easily', 'I had slight difficulty following them', 'I had moderate difficulty following them', 'I had great difficulty following them', 'I could not follow them at all', 'I did not need to follow any instructions', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 36, section: 'Worry, attention and physical sensations', question: 'Do you feel like you react too strongly to small things?', options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Every time', 'No situations like this came up', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 37, section: 'Worry, attention and physical sensations', question: 'Do you have trouble breathing, even when not doing anything?', options: ['No breathing difficulty at rest', 'Slight difficulty breathing at rest', 'Moderate difficulty breathing at rest', 'Severe difficulty breathing at rest', 'I am struggling to breathe right now', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 38, section: 'Worry, attention and physical sensations', question: 'Do your hands or body shake without a clear reason?', options: ['No unexplained shaking', 'One episode', '2–3 episodes', '4–6 episodes', '7 or more separate episodes', 'Almost continuous shaking', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 39, section: 'Worry, attention and physical sensations', question: 'Do you clench your jaw or grind your teeth often?', options: ['I did not notice either', 'I noticed it on 1–2 days or nights', 'On 3–6 days or nights', 'On 7–13 days or nights', 'Every day or night', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 40, section: 'Worry, attention and physical sensations', question: 'Do you feel too hot or cold for no clear reason?', options: ['Neither', 'Too hot only', 'Too cold only', 'Both hot and cold at different times', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 41, section: 'Worry, attention and physical sensations', question: 'Do your hands or feet feel numb or tingly without a reason?', options: ['Neither sensation', 'Numbness only', 'Tingling only', 'Both numbness and tingling', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },

  // Section 4: Mood Disorders (42-67, including 61 Personal safety)
  { id: 42, section: 'Mood and daily life', question: 'Have you been feeling sad or down lately?', options: ['I did not feel sad or down', 'A little sad or down', 'Moderately sad or down', 'Very sad or down', 'Extremely sad or down', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 43, section: 'Mood and daily life', question: 'Do you feel hopeless about your future?', options: ['I felt no hopelessness about my future', 'A little hopeless', 'Moderately hopeless', 'Very hopeless', 'Completely hopeless', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 44, section: 'Mood and daily life', question: 'Do you ever feel worthless or not good enough?', options: ['I never felt this way', 'Rarely', 'Sometimes', 'Often', 'Almost all the time', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 45, section: 'Mood and daily life', question: 'Have you been feeling lonely recently?', options: ['Not lonely', 'Slightly lonely', 'Moderately lonely', 'Very lonely', 'Extremely lonely', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 46, section: 'Mood and daily life', question: 'Do you feel guilty about anything lately?', options: ['I felt no guilt', 'A little guilt', 'Moderate guilt', 'Strong guilt', 'Overwhelming guilt', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 47, section: 'Mood and daily life', question: 'Have you been crying more than usual?', options: ['I cried less than usual', 'About the same as usual, including not at all', 'A little more than usual', 'Much more than usual', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 48, section: 'Mood and daily life', question: 'Do you feel down even when others try to support you?', options: ['My low mood lifted completely with support', 'I felt much better but still a little down', 'I felt slightly better but still down', 'My low mood stayed the same', 'I felt worse', 'I did not feel down', 'Nobody tried to support me when I felt down', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 49, section: 'Mood and daily life', question: 'Can you laugh and enjoy things as usual?', options: ['More than usual', 'As much as usual', 'A little less than usual', 'Much less than usual', 'I could not laugh or enjoy things at all', 'I’m not sure', 'Prefer not to answer'], kind: 'enjoyment' },
  { id: 50, section: 'Mood and daily life', question: 'Do you feel like a burden to others?', options: ['I never felt like a burden', 'I rarely felt like a burden', 'I sometimes felt like a burden', 'I often felt like a burden', 'I almost always felt like a burden', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 51, section: 'Mood and daily life', question: 'Are your thoughts slower than before?', options: ['My thinking felt faster than usual', 'About the same as usual', 'A little slower', 'Much slower', 'So slow that following a thought was difficult', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 52, section: 'Mood and daily life', question: 'Do you forget things more often than usual?', options: ['Less often than usual', 'About as often as usual', 'A little more often', 'Much more often', 'Almost constantly, much more than usual', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 53, section: 'Mood and daily life', question: 'Do you feel like you have failed in the past?', options: ['I did not feel I had failed', 'I felt I had failed in a few situations', 'I felt I had failed in several parts of my life', 'I felt I had failed in most parts of my life', 'I felt I had failed in everything', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 54, section: 'Mood and daily life', question: 'Do you feel like you are being punished?', options: ['I never felt I was being punished', 'Rarely', 'Sometimes', 'Often', 'Almost all the time', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 55, section: 'Mood and daily life', question: 'Do you feel upset with yourself?', options: ['Not upset with myself', 'A little upset with myself', 'Moderately upset with myself', 'Very upset with myself', 'Extremely upset with myself', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 56, section: 'Mood and daily life', question: 'Do you blame yourself for things?', options: ['I never blamed myself', 'I rarely blamed myself', 'I sometimes blamed myself', 'I often blamed myself', 'I almost always blamed myself', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 57, section: 'Mood and daily life', question: 'Do you think you are not doing as good as the people of your circle?', options: ['I felt I was doing better than my peers', 'About as well as my peers', 'A little worse than my peers', 'Much worse than my peers', 'I did not compare myself with others', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 58, section: 'Mood and daily life', question: 'Have you lost interest in things you used to enjoy?', options: ['I gained interest in these activities', 'My interest stayed the same', 'I lost a little interest', 'I lost most of my interest', 'I lost all interest', 'I cannot identify any activities I used to enjoy', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 59, section: 'Mood and daily life', question: 'Do you avoid meeting or talking to others?', options: ['I never avoided contact', 'I avoided contact on a few occasions', 'I avoided contact about half the time', 'I avoided most opportunities for contact', 'I avoided all opportunities for contact', 'I had no opportunity for contact', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 60, section: 'Mood and daily life', question: 'Is it hard for you to start tasks or activities?', options: ['I started tasks easily', 'Starting took a little extra effort', 'Starting took moderate effort', 'Starting took a great deal of effort', 'I could not get started at all', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 61, section: 'Personal safety', question: 'Do you have thoughts about hurting yourself or not wanting to live?', options: ['No, neither of these thoughts', 'Yes, thoughts of hurting myself, but not right now', 'Yes, thoughts of not wanting to live, but not right now', 'Yes, both kinds of thoughts, but not right now', 'Yes, I am having one or both thoughts right now', 'I am unsure whether I can stay safe', 'I am unsure whether I have had these thoughts', 'Prefer not to answer'], kind: 'safety' },
  { id: 62, section: 'Mood and daily life', question: 'Can you still enjoy things like reading, music, or TV?', options: ['More enjoyment than usual', 'As much enjoyment as usual', 'A little less enjoyment', 'Much less enjoyment', 'No enjoyment at all', 'I did not try any of these or similar activities', 'I’m not sure', 'Prefer not to answer'], kind: 'enjoyment' },
  { id: 63, section: 'Mood and daily life', question: 'Do you avoid asking for help even when you need it?', options: ['I asked for help whenever I needed it', 'I rarely avoided asking', 'I sometimes avoided asking', 'I often avoided asking', 'I always avoided asking', 'I did not need help', 'I needed help but had nobody to ask', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 64, section: 'Mood and daily life', question: 'Do you find it hard to take care of yourself (like bathing, brushing)?', options: ['I managed self-care easily', 'It took a little extra effort', 'It took moderate effort', 'It was very difficult to manage', 'I could not manage basic self-care', 'I normally receive assistance and cannot compare', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 65, section: 'Mood and daily life', question: 'Have you been avoiding even close friends?', options: ['I did not avoid close friends', 'I rarely avoided them', 'I sometimes avoided them', 'I often avoided them', 'I avoided them every time', 'I had no opportunity to interact with them', 'I do not have close friends', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 66, section: 'Mood and daily life', question: 'Do you give up when things feel difficult?', options: ['I kept trying every time', 'I rarely gave up', 'I sometimes gave up', 'I often gave up', 'I gave up every time', 'I did not face a difficult situation', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 67, section: 'Mood and daily life', question: 'Do you avoid making any plans for your future?', options: ['I did not avoid making plans', 'I rarely avoided planning', 'I sometimes avoided planning', 'I often avoided planning', 'I avoided planning altogether', 'I had no occasion to make plans', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },

  // Section 5: Trauma-Related Disorders (68-71)
  { id: 68, section: 'Sleep, energy and connection', question: 'Do you feel emotionally disconnected or numb?', options: ['I felt emotionally connected', 'I felt slightly disconnected or numb', 'Moderately disconnected or numb', 'Very disconnected or numb', 'Completely disconnected or numb', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 69, section: 'Sleep, energy and connection', question: 'Do you feel like you are in a dream or not fully awake?', options: ['Never', 'Once', 'More than once, but on fewer than 7 days', 'On 7–13 days', 'Every day', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 70, section: 'Sleep, energy and connection', question: 'Are you having trouble sleeping?', options: ['No trouble sleeping', 'Trouble falling asleep only', 'Trouble staying asleep only', 'Waking too early only', 'More than one of these problems', 'A different sleep difficulty', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 71, section: 'Sleep, energy and connection', question: 'Do you often feel tired or low on energy?', options: ['Never', 'On 1–2 days', 'On 3–6 days', 'On 7–10 days', 'On 11–13 days', 'Every day', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },

  // Section 6: Obsessive-Compulsive and Related Disorders (72, 74, 75, 76)
  { id: 72, section: 'Habits and planning', question: 'Is it hard to plan your daily tasks?', options: ['I could plan my day easily', 'Planning took a little extra effort', 'Planning took moderate effort', 'Planning was very difficult', 'I could not plan my day at all', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 74, section: 'Habits and planning', question: "Do you do things without thinking when you're feeling low?", options: ['I never acted without thinking when I felt low', 'Rarely', 'Sometimes', 'Often', 'Every time I felt low', 'I did not feel low', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 75, section: 'Habits and planning', question: "Do you often delay your work even when it's urgent?", options: ['I never delayed urgent work', 'I rarely delayed it', 'I sometimes delayed it', 'I often delayed it', 'I delayed it every time', 'I had no urgent work', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
  { id: 76, section: 'Habits and planning', question: 'Do you stay in bed or sleep to avoid doing things?', options: ['I never stayed in bed or slept to avoid tasks', 'I did this on 1–2 days', 'On 3–6 days', 'On 7–13 days', 'Every day', 'I’m not sure', 'Prefer not to answer'], kind: 'experience' },
];

interface SectionDefinition {
  slug: string;
  abbreviation: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  questionIds: number[];
}

const SECTION_DEFINITIONS: SectionDefinition[] = [
  {
    slug: 'smha-demographics',
    abbreviation: 'SMHA-DEMO',
    title: '1. Demographic Information',
    description: 'Background information about your programme, living situation, and prior mental health history (10 questions).',
    estimatedMinutes: 2,
    questionIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  },
  {
    slug: 'smha-stress',
    abbreviation: 'SMHA-STRESS',
    title: '2. Stress-Related Conditions',
    description: 'Academic workload, financial stress, exams, expectations, and study-related burnout over the past 14 days (15 questions).',
    estimatedMinutes: 3,
    questionIds: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25],
  },
  {
    slug: 'smha-anxiety',
    abbreviation: 'SMHA-ANXIETY',
    title: '3. Anxiety Disorders',
    description: 'Worry, irritability, attention, decision-making, and physical sensations over the past 14 days (16 questions).',
    estimatedMinutes: 4,
    questionIds: [26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41],
  },
  {
    slug: 'smha-mood',
    abbreviation: 'SMHA-MOOD',
    title: '4. Mood Disorders',
    description: 'Sadness, hopelessness, enjoyment, self-worth, social withdrawal, and personal safety over the past 14 days (26 questions).',
    estimatedMinutes: 5,
    questionIds: [42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67],
  },
  {
    slug: 'smha-trauma',
    abbreviation: 'SMHA-TRAUMA',
    title: '5. Trauma-Related Disorders',
    description: 'Emotional disconnection, derealization, sleep disturbance, and low energy over the past 14 days (4 questions).',
    estimatedMinutes: 2,
    questionIds: [68, 69, 70, 71],
  },
  {
    slug: 'smha-ocd',
    abbreviation: 'SMHA-OCD',
    title: '6. Obsessive-Compulsive & Related Disorders',
    description: 'Daily task planning, impulsive actions, procrastination, and avoidance behaviors over the past 14 days (4 questions).',
    estimatedMinutes: 2,
    questionIds: [72, 74, 75, 76],
  },
];

function buildSeverityRanges(maxScore: number) {
  if (maxScore === 0) {
    return [
      {
        label: 'Recorded',
        min: 0,
        max: 0,
        color: '#6366f1',
        interpretation: 'Demographic background information has been saved.',
        recommendation: 'Proceed to the next assessment section.',
        requiresProfessionalReferral: false,
      },
    ];
  }
  const t1 = Math.round(maxScore * 0.2);
  const t2 = Math.round(maxScore * 0.4);
  const t3 = Math.round(maxScore * 0.6);
  const t4 = Math.round(maxScore * 0.8);
  return [
    { label: 'Minimal', min: 0, max: t1, color: '#22c55e', interpretation: 'Minimal symptoms in this domain over the past 14 days.', recommendation: 'Continue healthy routines and self-care.', requiresProfessionalReferral: false },
    { label: 'Mild', min: t1 + 1, max: t2, color: '#84cc16', interpretation: 'Mild symptoms detected in this domain.', recommendation: 'Monitor your wellbeing and use guided MindLoom exercises.', requiresProfessionalReferral: false },
    { label: 'Moderate', min: t2 + 1, max: t3, color: '#f59e0b', interpretation: 'Moderate symptoms affecting daily functioning.', recommendation: 'Consider discussing these results with a counselor or healthcare provider.', requiresProfessionalReferral: true },
    { label: 'Moderately Severe', min: t3 + 1, max: t4, color: '#f97316', interpretation: 'Moderately severe symptoms detected in this domain.', recommendation: 'Strongly recommend evaluation by a mental health professional.', requiresProfessionalReferral: true },
    { label: 'Severe', min: t4 + 1, max: maxScore, color: '#ef4444', interpretation: 'Severe symptoms detected in this domain.', recommendation: 'Please seek prompt support from a licensed professional or campus counseling.', requiresProfessionalReferral: true },
  ];
}

export async function seedStudentMentalHealthAssessment(categoryId?: string): Promise<void> {
  let targetCatId = categoryId;
  if (!targetCatId) {
    const cat = await PsychologyCategory.findOneAndUpdate(
      { slug: 'student-mental-health' },
      {
        $set: {
          name: 'Student Mental Health',
          slug: 'student-mental-health',
          description: '6-section Student Mental Health Assessment covering Demographics, Stress-Related Conditions, Anxiety, Mood, Trauma-Related, and OCD-Related Disorders.',
          shortDescription: '6-section student mental health & disorder screening',
          icon: 'graduation-cap',
          color: '#6366f1',
          riskLevel: 'high',
          professionalReferralThreshold: 'moderate',
          displayOrder: 0,
          isActive: true,
        },
      },
      { upsert: true, new: true },
    );
    targetCatId = cat.id || cat._id.toString();
  }

  // Remove legacy single-questionnaire smha-14d if it exists
  const legacyDoc = await Questionnaire.findOne({ slug: 'smha-14d' });
  if (legacyDoc) {
    await Question.deleteMany({ questionnaireId: legacyDoc._id });
    await Questionnaire.deleteOne({ _id: legacyDoc._id });
    logger.info('Removed legacy single-questionnaire smha-14d.');
  }

  const questionById = new Map(STUDENT_MENTAL_HEALTH_V2_QUESTIONS.map((q) => [q.id, q]));

  for (const sec of SECTION_DEFINITIONS) {
    const secQuestions = sec.questionIds.map((id) => questionById.get(id)!).filter(Boolean);
    const maxScore = sec.slug === 'smha-demographics' ? 0 : secQuestions.length * 4;

    const qDoc = await Questionnaire.findOneAndUpdate(
      { slug: sec.slug },
      {
        $set: {
          categoryId: targetCatId,
          title: sec.title,
          abbreviation: sec.abbreviation,
          slug: sec.slug,
          description: sec.description,
          instructions:
            'Choose one answer per question. Think about the past 14 days including today. Current safety concerns take priority.',
          version: 2,
          totalQuestions: secQuestions.length,
          maxScore,
          minScore: 0,
          timeframeText: 'Past 14 days, including today',
          scoringMethod: 'sum',
          estimatedMinutes: sec.estimatedMinutes,
          source: 'Student Mental Health Assessment v2.0',
          isActive: true,
          severityRanges: buildSeverityRanges(maxScore),
        },
      },
      { upsert: true, new: true },
    );

    await Question.deleteMany({ questionnaireId: qDoc._id });
    const docs = secQuestions.map((q, idx) => ({
      questionnaireId: qDoc._id,
      text: q.question,
      helpText: `${sec.title} • ${q.section}`,
      questionType: q.kind ? 'likert' : 'multiple-choice',
      options: mapQuestionOptions(q),
      isReverse: false,
      order: idx + 1,
      isRequired: true,
    }));
    await Question.insertMany(docs);
  }

  logger.info('Seeded 6 Student Mental Health Assessment section questionnaires (v2.0).');
}
