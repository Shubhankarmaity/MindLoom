import { PsychologyCategory } from '../../models';
import { logger } from '../../shared';

export const categoriesData = [
  {
    name: 'Depression',
    slug: 'depression',
    description: 'Persistent feelings of sadness, loss of interest, low energy, and emotional distress.',
    shortDescription: 'Persistent sadness and loss of interest',
    icon: 'cloud-rain',
    color: '#6366f1',
    riskLevel: 'high',
    professionalReferralThreshold: 'moderate',
    displayOrder: 1,
    symptoms: [
      { name: 'Depressed mood', description: 'Feeling down, hopeless, or sad most of the day.' },
      { name: 'Anhedonia', description: 'Loss of interest or pleasure in activities previously enjoyed.' },
      { name: 'Fatigue', description: 'Decreased energy or persistent tiredness.' },
      { name: 'Sleep disturbance', description: 'Insomnia or hypersomnia nearly every day.' },
    ],
  },
  {
    name: 'Anxiety',
    slug: 'anxiety',
    description: 'Excessive worry, nervousness, physical tension, and fear regarding everyday situations.',
    shortDescription: 'Excessive worry, nervousness, and fear',
    icon: 'activity',
    color: '#f59e0b',
    riskLevel: 'high',
    professionalReferralThreshold: 'moderate',
    displayOrder: 2,
    symptoms: [
      { name: 'Excessive worry', description: 'Difficulty controlling constant worry about multiple concerns.' },
      { name: 'Restlessness', description: 'Feeling keying up or on edge.' },
      { name: 'Muscle tension', description: 'Physical stiffness or body tightness.' },
      { name: 'Irritability', description: 'Becoming easily annoyed or reactive.' },
    ],
  },
  {
    name: 'Stress',
    slug: 'stress',
    description: 'Physical, mental, or emotional strain caused by demanding or overwhelming life events.',
    shortDescription: 'Overwhelm and tension from life demands',
    icon: 'zap',
    color: '#ef4444',
    riskLevel: 'moderate',
    professionalReferralThreshold: 'moderately-severe',
    displayOrder: 3,
    symptoms: [
      { name: 'Overwhelm', description: 'Feeling unable to cope with current workload or life stressors.' },
      { name: 'Irritability', description: 'Short temper or emotional reactivity.' },
      { name: 'Headaches', description: 'Tension headaches or physical exhaustion.' },
    ],
  },
  {
    name: 'Insomnia',
    slug: 'insomnia',
    description: 'Difficulty falling asleep, staying asleep, or achieving restful, restorative sleep.',
    shortDescription: 'Sleep difficulty and daytime fatigue',
    icon: 'moon',
    color: '#8b5cf6',
    riskLevel: 'moderate',
    professionalReferralThreshold: 'moderate',
    displayOrder: 4,
    symptoms: [
      { name: 'Sleep latency', description: 'Taking longer than 30 minutes to fall asleep.' },
      { name: 'Frequent awakenings', description: 'Waking up multiple times during the night.' },
      { name: 'Daytime fatigue', description: 'Low energy and difficulty focusing during waking hours.' },
    ],
  },
  {
    name: 'Burnout',
    slug: 'burnout',
    description: 'State of emotional, physical, and mental exhaustion caused by excessive and prolonged stress.',
    shortDescription: 'Occupational exhaustion and detachment',
    icon: 'flame',
    color: '#f97316',
    riskLevel: 'moderate',
    professionalReferralThreshold: 'moderate',
    displayOrder: 5,
    symptoms: [
      { name: 'Exhaustion', description: 'Feeling drained and unable to handle work demands.' },
      { name: 'Cynicism', description: 'Detachment and negative feelings toward work or responsibilities.' },
      { name: 'Reduced efficacy', description: 'Feeling ineffective or unaccomplished.' },
    ],
  },
  {
    name: 'Obsessive-Compulsive Tendencies',
    slug: 'ocd',
    description: 'Unwanted intrusive thoughts (obsessions) and repetitive behaviors (compulsions).',
    shortDescription: 'Intrusive thoughts and repetitive behaviors',
    icon: 'repeat',
    color: '#06b6d4',
    riskLevel: 'high',
    professionalReferralThreshold: 'moderate',
    displayOrder: 6,
    symptoms: [
      { name: 'Intrusive thoughts', description: 'Recurrent, distressing mental images or ideas.' },
      { name: 'Compulsive checking', description: 'Repetitive actions performed to relieve anxiety.' },
    ],
  },
  {
    name: 'Attention & Focus',
    slug: 'adhd',
    description: 'Challenges with sustained attention, organization, impulse control, and task completion.',
    shortDescription: 'Inattention, disorganization, and impulsivity',
    icon: 'target',
    color: '#10b981',
    riskLevel: 'moderate',
    professionalReferralThreshold: 'moderate',
    displayOrder: 7,
    symptoms: [
      { name: 'Inattention', description: 'Difficulty sustaining focus on lengthy or routine tasks.' },
      { name: 'Disorganization', description: 'Trouble managing time, schedules, or belongings.' },
    ],
  },
  {
    name: 'Trauma & PTSD',
    slug: 'ptsd',
    description: 'Stress responses triggered by past distressing, overwhelming, or traumatic life events.',
    shortDescription: 'Distress and intrusive memories from past trauma',
    icon: 'shield-alert',
    color: '#dc2626',
    riskLevel: 'high',
    professionalReferralThreshold: 'mild',
    displayOrder: 8,
    symptoms: [
      { name: 'Intrusive memories', description: 'Unwanted distressing recollections or flashbacks.' },
      { name: 'Avoidance', description: 'Steering clear of places, people, or thoughts linked to trauma.' },
    ],
  },
  {
    name: 'Social Anxiety',
    slug: 'social-anxiety',
    description: 'Fear of social situations involving interaction, observation, or scrutiny by others.',
    shortDescription: 'Fear of social judgment and scrutiny',
    icon: 'users',
    color: '#3b82f6',
    riskLevel: 'moderate',
    professionalReferralThreshold: 'moderate',
    displayOrder: 9,
    symptoms: [
      { name: 'Fear of judgment', description: 'Worry about being embarrassed, humiliated, or rejected.' },
      { name: 'Social avoidance', description: 'Canceling or avoiding social gatherings.' },
    ],
  },
  {
    name: 'Self-Esteem & Self-Worth',
    slug: 'self-esteem',
    description: 'Persistently negative evaluation of oneself, harsh self-criticism, and feelings of inadequacy.',
    shortDescription: 'Negative self-judgment and feelings of inadequacy',
    icon: 'heart',
    color: '#ec4899',
    riskLevel: 'low',
    professionalReferralThreshold: 'severe',
    displayOrder: 10,
    symptoms: [
      { name: 'Harsh self-talk', description: 'Persistent internal criticism and negative self-evaluation.' },
      { name: 'Imposter feelings', description: 'Attributing success to luck and doubting own abilities.' },
    ],
  },
  {
    name: 'Anger Management',
    slug: 'anger-management',
    description: 'Difficulty processing, regulating, and constructively expressing feelings of anger or frustration.',
    shortDescription: 'Emotional outbursts and difficulty managing anger',
    icon: 'alert-triangle',
    color: '#b91c1c',
    riskLevel: 'high',
    professionalReferralThreshold: 'moderate',
    displayOrder: 11,
    symptoms: [
      { name: 'Explosive reactions', description: 'Outbursts of temper disproportionate to the trigger.' },
      { name: 'Lingering resentment', description: 'Holding onto anger and frustration for long periods.' },
    ],
  },
  {
    name: 'Substance Use Concern',
    slug: 'substance-use',
    description: 'Potentially harmful patterns of alcohol, prescription, or recreational substance consumption.',
    shortDescription: 'Harmful patterns of alcohol or substance use',
    icon: 'alert-circle',
    color: '#475569',
    riskLevel: 'critical',
    professionalReferralThreshold: 'mild',
    displayOrder: 12,
    symptoms: [
      { name: 'Increased tolerance', description: 'Needing higher amounts of substance to achieve same effect.' },
      { name: 'Cravings', description: 'Strong urges or desires to consume substance.' },
    ],
  },
  {
    name: 'Eating & Body Image',
    slug: 'eating-disorders',
    description: 'Distressing thoughts and patterns regarding food consumption, weight, and body shape.',
    shortDescription: 'Distress surrounding food, weight, and body image',
    icon: 'sun',
    color: '#14b8a6',
    riskLevel: 'high',
    professionalReferralThreshold: 'mild',
    displayOrder: 13,
    symptoms: [
      { name: 'Body dissatisfaction', description: 'Preoccupation with body shape or perceived flaws.' },
      { name: 'Restrictive habits', description: 'Strict or anxiety-driven rules around eating.' },
    ],
  },
];

export async function seedCategories(): Promise<Map<string, string>> {
  logger.info('Seeding 13 Psychology Categories...');
  const categoryIdMap = new Map<string, string>();

  for (const cat of categoriesData) {
    const doc = await PsychologyCategory.findOneAndUpdate(
      { slug: cat.slug },
      { $set: cat },
      { upsert: true, new: true },
    );
    categoryIdMap.set(cat.slug, doc.id || doc._id.toString());
  }

  logger.info(`Successfully seeded ${categoryIdMap.size} Psychology Categories.`);
  return categoryIdMap;
}
