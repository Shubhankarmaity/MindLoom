import { Questionnaire, Question } from '../../models';
import { logger } from '../../shared';
import { seedStudentMentalHealthAssessment } from './studentMentalHealth.seed';

export async function seedQuestionnaires(categoryIdMap: Map<string, string>): Promise<void> {
  logger.info('Seeding Validated Questionnaires & Questions...');

  const depressionCatId = categoryIdMap.get('depression');
  const anxietyCatId = categoryIdMap.get('anxiety');
  const stressCatId = categoryIdMap.get('stress');
  const insomniaCatId = categoryIdMap.get('insomnia');

  if (!depressionCatId || !anxietyCatId || !stressCatId || !insomniaCatId) {
    throw new Error('Required category IDs missing for questionnaire seeding.');
  }

  // 1. PHQ-9 (Depression)
  const phq9Doc = await Questionnaire.findOneAndUpdate(
    { slug: 'phq-9' },
    {
      $set: {
        categoryId: depressionCatId,
        title: 'Patient Health Questionnaire 9-item Scale',
        abbreviation: 'PHQ-9',
        slug: 'phq-9',
        description: 'A validated 9-question tool used to measure depression severity over the last 2 weeks.',
        instructions: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
        version: 1,
        totalQuestions: 9,
        maxScore: 27,
        minScore: 0,
        timeframeText: 'Over the last 2 weeks',
        scoringMethod: 'sum',
        estimatedMinutes: 5,
        source: 'Spitzer et al., 1999',
        isActive: true,
        severityRanges: [
          {
            label: 'None-Minimal',
            min: 0,
            max: 4,
            color: '#22c55e',
            interpretation: 'Minimal or no depressive symptoms detected.',
            recommendation: 'Continue maintaining healthy lifestyle habits and self-care.',
            requiresProfessionalReferral: false,
          },
          {
            label: 'Mild Depression',
            min: 5,
            max: 9,
            color: '#84cc16',
            interpretation: 'Mild depressive symptoms detected.',
            recommendation: 'Engage in guided daily digital therapy activities (journaling, breathing exercises).',
            requiresProfessionalReferral: false,
          },
          {
            label: 'Moderate Depression',
            min: 10,
            max: 14,
            color: '#f59e0b',
            interpretation: 'Moderate depressive symptoms present.',
            recommendation: 'Recommend structured therapy plan and considering consultation with a mental health professional.',
            requiresProfessionalReferral: true,
          },
          {
            label: 'Moderately Severe Depression',
            min: 15,
            max: 19,
            color: '#f97316',
            interpretation: 'Moderately severe depressive symptoms detected.',
            recommendation: 'Strongly recommend evaluation by a licensed psychologist or physician.',
            requiresProfessionalReferral: true,
          },
          {
            label: 'Severe Depression',
            min: 20,
            max: 27,
            color: '#ef4444',
            interpretation: 'Severe depressive symptoms detected.',
            recommendation: 'Urgent professional mental health evaluation is recommended.',
            requiresProfessionalReferral: true,
          },
        ],
      },
    },
    { upsert: true, new: true },
  );

  const phq9Options = [
    { label: 'Not at all', value: 0 },
    { label: 'Several days', value: 1 },
    { label: 'More than half the days', value: 2 },
    { label: 'Nearly every day', value: 3 },
  ];

  const phq9Questions = [
    'Little interest or pleasure in doing things',
    'Feeling down, depressed, or hopeless',
    'Trouble falling or staying asleep, or sleeping too much',
    'Feeling tired or having little energy',
    'Poor appetite or overeating',
    'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
    'Trouble concentrating on things, such as reading the newspaper or watching television',
    'Moving or speaking so slowly that other people could have noticed. Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual',
    'Thoughts that you would be better off dead, or of hurting yourself in some way',
  ];

  await Question.deleteMany({ questionnaireId: phq9Doc._id });
  for (let i = 0; i < phq9Questions.length; i++) {
    await Question.create({
      questionnaireId: phq9Doc._id,
      text: phq9Questions[i],
      questionType: 'likert',
      options: phq9Options,
      isReverse: false,
      order: i + 1,
      isRequired: true,
    });
  }

  // 2. GAD-7 (Anxiety)
  const gad7Doc = await Questionnaire.findOneAndUpdate(
    { slug: 'gad-7' },
    {
      $set: {
        categoryId: anxietyCatId,
        title: 'Generalized Anxiety Disorder 7-item Scale',
        abbreviation: 'GAD-7',
        slug: 'gad-7',
        description: 'A brief, validated 7-question scale measuring general anxiety severity.',
        instructions: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
        version: 1,
        totalQuestions: 7,
        maxScore: 21,
        minScore: 0,
        timeframeText: 'Over the last 2 weeks',
        scoringMethod: 'sum',
        estimatedMinutes: 4,
        source: 'Spitzer et al., 2006',
        isActive: true,
        severityRanges: [
          {
            label: 'Minimal Anxiety',
            min: 0,
            max: 4,
            color: '#22c55e',
            interpretation: 'Minimal anxiety symptoms present.',
            recommendation: 'Maintain current wellness routines.',
            requiresProfessionalReferral: false,
          },
          {
            label: 'Mild Anxiety',
            min: 5,
            max: 9,
            color: '#84cc16',
            interpretation: 'Mild anxiety symptoms present.',
            recommendation: 'Practice daily 4-7-8 breathing exercises and progressive muscle relaxation.',
            requiresProfessionalReferral: false,
          },
          {
            label: 'Moderate Anxiety',
            min: 10,
            max: 14,
            color: '#f59e0b',
            interpretation: 'Moderate anxiety symptoms detected.',
            recommendation: 'Engage in cognitive restructuring exercises and consider professional consultation.',
            requiresProfessionalReferral: true,
          },
          {
            label: 'Severe Anxiety',
            min: 15,
            max: 21,
            color: '#ef4444',
            interpretation: 'Severe anxiety symptoms detected.',
            recommendation: 'Professional clinical evaluation is recommended.',
            requiresProfessionalReferral: true,
          },
        ],
      },
    },
    { upsert: true, new: true },
  );

  const gad7Options = [
    { label: 'Not at all', value: 0 },
    { label: 'Several days', value: 1 },
    { label: 'More than half the days', value: 2 },
    { label: 'Nearly every day', value: 3 },
  ];

  const gad7Questions = [
    'Feeling nervous, anxious, or on edge',
    'Not being able to stop or control worrying',
    'Worrying too much about different things',
    'Trouble relaxing',
    'Being so restless that it is hard to sit still',
    'Becoming easily annoyed or irritable',
    'Feeling afraid as if something awful might happen',
  ];

  await Question.deleteMany({ questionnaireId: gad7Doc._id });
  for (let i = 0; i < gad7Questions.length; i++) {
    await Question.create({
      questionnaireId: gad7Doc._id,
      text: gad7Questions[i],
      questionType: 'likert',
      options: gad7Options,
      isReverse: false,
      order: i + 1,
      isRequired: true,
    });
  }

  // 3. PSS-10 (Perceived Stress Scale)
  const pss10Doc = await Questionnaire.findOneAndUpdate(
    { slug: 'pss-10' },
    {
      $set: {
        categoryId: stressCatId,
        title: 'Perceived Stress Scale 10-item',
        abbreviation: 'PSS-10',
        slug: 'pss-10',
        description: 'Measures the degree to which situations in life are appraised as unpredictable, uncontrollable, and overwhelming.',
        instructions: 'In the last month, how often have you felt or thought a certain way?',
        version: 1,
        totalQuestions: 10,
        maxScore: 40,
        minScore: 0,
        timeframeText: 'In the last month',
        scoringMethod: 'sum',
        estimatedMinutes: 6,
        source: 'Cohen et al., 1983',
        isActive: true,
        severityRanges: [
          {
            label: 'Low Stress',
            min: 0,
            max: 13,
            color: '#22c55e',
            interpretation: 'Low perceived stress level.',
            recommendation: 'Continue regular physical activity and mindfulness routines.',
            requiresProfessionalReferral: false,
          },
          {
            label: 'Moderate Stress',
            min: 14,
            max: 26,
            color: '#f59e0b',
            interpretation: 'Moderate perceived stress level.',
            recommendation: 'Implement stress reduction techniques such as daily guided meditation and time management.',
            requiresProfessionalReferral: false,
          },
          {
            label: 'High Perceived Stress',
            min: 27,
            max: 40,
            color: '#ef4444',
            interpretation: 'High perceived stress level detected.',
            recommendation: 'Recommend structured burnout prevention activities and consulting a healthcare professional.',
            requiresProfessionalReferral: true,
          },
        ],
      },
    },
    { upsert: true, new: true },
  );

  const pss10Options = [
    { label: 'Never', value: 0 },
    { label: 'Almost never', value: 1 },
    { label: 'Sometimes', value: 2 },
    { label: 'Fairly often', value: 3 },
    { label: 'Very often', value: 4 },
  ];

  const pss10Questions = [
    { text: 'Been upset because of something that happened unexpectedly?', isReverse: false },
    { text: 'Felt that you were unable to control the important things in your life?', isReverse: false },
    { text: 'Felt nervous and stressed?', isReverse: false },
    { text: 'Felt confident about your ability to handle your personal problems?', isReverse: true },
    { text: 'Felt that things were going your way?', isReverse: true },
    { text: 'Found that you could not cope with all the things that you had to do?', isReverse: false },
    { text: 'Been able to control irritations in your life?', isReverse: true },
    { text: 'Felt that you were on top of things?', isReverse: true },
    { text: 'Been angered because of things that were outside of your control?', isReverse: false },
    { text: 'Felt difficulties were piling up so high that you could not overcome them?', isReverse: false },
  ];

  await Question.deleteMany({ questionnaireId: pss10Doc._id });
  for (let i = 0; i < pss10Questions.length; i++) {
    const qItem = pss10Questions[i]!;
    await Question.create({
      questionnaireId: pss10Doc._id,
      text: qItem.text,
      questionType: 'likert',
      options: pss10Options,
      isReverse: qItem.isReverse,
      order: i + 1,
      isRequired: true,
    });
  }

  // 4. ISI (Insomnia Severity Index)
  const isiDoc = await Questionnaire.findOneAndUpdate(
    { slug: 'isi' },
    {
      $set: {
        categoryId: insomniaCatId,
        title: 'Insomnia Severity Index 7-item Scale',
        abbreviation: 'ISI',
        slug: 'isi',
        description: 'Assesses the nature, severity, and impact of insomnia symptoms over the past 2 weeks.',
        instructions: 'Please rate the severity of your sleep problems over the last 2 weeks.',
        version: 1,
        totalQuestions: 7,
        maxScore: 28,
        minScore: 0,
        timeframeText: 'Over the last 2 weeks',
        scoringMethod: 'sum',
        estimatedMinutes: 4,
        source: 'Bastien et al., 2001',
        isActive: true,
        severityRanges: [
          {
            label: 'No Clinically Significant Insomnia',
            min: 0,
            max: 7,
            color: '#22c55e',
            interpretation: 'No significant sleep disturbance.',
            recommendation: 'Maintain consistent sleep schedule.',
            requiresProfessionalReferral: false,
          },
          {
            label: 'Subthreshold Insomnia',
            min: 8,
            max: 14,
            color: '#84cc16',
            interpretation: 'Mild sleep difficulty detected.',
            recommendation: 'Follow sleep hygiene activities (limit screen time before bed, consistent wake time).',
            requiresProfessionalReferral: false,
          },
          {
            label: 'Moderate Severity Insomnia',
            min: 15,
            max: 21,
            color: '#f59e0b',
            interpretation: 'Moderate insomnia detected.',
            recommendation: 'Engage in CBT-I (Cognitive Behavioral Therapy for Insomnia) exercises.',
            requiresProfessionalReferral: true,
          },
          {
            label: 'Severe Insomnia',
            min: 22,
            max: 28,
            color: '#ef4444',
            interpretation: 'Severe insomnia detected.',
            recommendation: 'Medical or psychological sleep evaluation is recommended.',
            requiresProfessionalReferral: true,
          },
        ],
      },
    },
    { upsert: true, new: true },
  );

  const isiOptions = [
    { label: 'None', value: 0 },
    { label: 'Mild', value: 1 },
    { label: 'Moderate', value: 2 },
    { label: 'Severe', value: 3 },
    { label: 'Very Severe', value: 4 },
  ];

  const isiQuestions = [
    'Difficulty falling asleep',
    'Difficulty staying asleep',
    'Problem waking up too early',
    'How satisfied/dissatisfied are you with your current sleep pattern?',
    'How noticeable to others do you think your sleep problem is in terms of impairing the quality of your life?',
    'How worried/distressed are you about your current sleep problem?',
    'To what extent do you consider your sleep problem to interfere with your daily functioning?',
  ];

  await Question.deleteMany({ questionnaireId: isiDoc._id });
  for (let i = 0; i < isiQuestions.length; i++) {
    await Question.create({
      questionnaireId: isiDoc._id,
      text: isiQuestions[i],
      questionType: 'likert',
      options: isiOptions,
      isReverse: false,
      order: i + 1,
      isRequired: true,
    });
  }

  await seedStudentMentalHealthAssessment(categoryIdMap.get('student-mental-health'));

  logger.info('Successfully seeded PHQ-9, GAD-7, PSS-10, ISI, and SMHA questionnaires!');
}
