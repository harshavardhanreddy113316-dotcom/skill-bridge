import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Check, Target, Clock, BookOpen, Zap, Brain, Code, Globe, Shield, BarChart3, Palette, Smartphone, Terminal, Cloud, Cpu, Gamepad2, Link2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { skillCategories, getSkillCategory } from '../data/skillCategories';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Input, Checkbox, RadioGroup } from '../components/ui/Input';
import { cn, formatDuration } from '../utils/helpers';

const steps = [
  { id: 'interests', title: 'Your Interests', description: 'What subjects interest you? Select all that apply.' },
  { id: 'experience', title: 'Experience Level', description: 'What is your current experience level?' },
  { id: 'goals', title: 'Learning Goals', description: 'What are you hoping to achieve?' },
  { id: 'preferences', title: 'Preferences', description: 'How do you prefer to learn?' },
  { id: 'complete', title: 'All Set!', description: 'We\'ll create your personalized roadmap.' },
];

const experienceLevels = [
  { value: 'none', label: 'No Experience', description: 'I\'m completely new to technology' },
  { value: 'beginner', label: 'Beginner', description: 'I know some basics but want structured learning' },
  { value: 'intermediate', label: 'Intermediate', description: 'I have solid foundations, want to specialize' },
  { value: 'advanced', label: 'Advanced', description: 'I\'m experienced, looking for advanced topics' },
];

const learningGoals = [
  { value: 'career-switch', label: 'Career Switch', description: 'Transition into a new tech role' },
  { value: 'skill-upgrade', label: 'Skill Upgrade', description: 'Level up in my current role' },
  { value: 'personal-project', label: 'Personal Project', description: 'Build something for myself' },
  { value: 'academic', label: 'Academic', description: 'Support my studies or research' },
  { value: 'freelancing', label: 'Freelancing', description: 'Build skills for client work' },
  { value: 'exploration', label: 'Exploration', description: 'Just exploring what\'s out there' },
];

const timeCommitments = [
  { value: '30min', label: '30 min/day', description: 'Light learning alongside other commitments' },
  { value: '1hour', label: '1 hour/day', description: 'Regular consistent learning' },
  { value: '2hours', label: '2 hours/day', description: 'Dedicated learning time' },
  { value: '3hours', label: '3 hours/day', description: 'Intensive learning' },
  { value: '4hours+', label: '4+ hours/day', description: 'Full-time learning pace' },
];

const learningPreferences = [
  { value: 'practical', label: 'Project-Based', description: 'Learn by building real projects' },
  { value: 'theory', label: 'Concept-First', description: 'Understand theory before practice' },
  { value: 'balanced', label: 'Balanced', description: 'Mix of theory and hands-on' },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { actions } = useApp();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    interests: [] as string[],
    experienceLevel: 'beginner',
    learningGoals: [] as string[],
    timeCommitment: '1hour',
    learningPreference: 'balanced',
  });

  const currentStepData = steps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === steps.length - 1;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeOnboarding = () => {
    const profile = {
      interests: formData.interests as any,
      experienceLevel: formData.experienceLevel as any,
      learningGoals: formData.learningGoals as any,
      timeCommitment: formData.timeCommitment as any,
      learningPreference: formData.learningPreference as any,
      completedOnboarding: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    actions.completeOnboarding(profile);
    navigate('/roadmaps');
  };

  const toggleInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const toggleGoal = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      learningGoals: prev.learningGoals.includes(goal)
        ? prev.learningGoals.filter(g => g !== goal)
        : [...prev.learningGoals, goal],
    }));
  };

  return (
    <div className="min-h-screen bg-obsidian-500">
      <div className="section-container py-12 lg:py-16">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-electric-purple to-electric-violet flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <h1 className="font-display text-4xl lg:text-5xl font-bold text-white mb-4">
              Let's personalize your learning journey
            </h1>
            <p className="text-charcoal-300 text-lg">
              Answer a few questions and we'll create a custom roadmap tailored to your goals.
            </p>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <React.Fragment key={step.id}>
                  <div className="flex items-center gap-2">
                    <div className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center font-medium text-sm transition-all',
                      index < currentStep ? 'bg-emerald-500 text-white' :
                      index === currentStep ? 'bg-electric-purple text-white ring-4 ring-electric-purple/30' :
                      'bg-charcoal-500/50 text-charcoal-300'
                    )}>
                      {index < currentStep ? <Check className="w-5 h-5" /> : index + 1}
                    </div>
                    <span className={cn(
                      'hidden sm:block text-sm font-medium',
                      index <= currentStep ? 'text-white' : 'text-charcoal-300'
                    )}>{step.title}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={cn(
                      'hidden lg:block w-20 h-0.5',
                      index < currentStep ? 'bg-emerald-500' : 'bg-white/10'
                    )} />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <Card variant="gradient" padding="xl" className="mb-8">
            <div className="text-center mb-6">
              <h2 className="font-display text-2xl font-bold text-white mb-2">{currentStepData.title}</h2>
              <p className="text-charcoal-300">{currentStepData.description}</p>
            </div>

            {currentStep === 0 && (
              <div className="space-y-6">
                <p className="text-charcoal-300 text-center">Select all that interest you (minimum 1)</p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {skillCategories.map((category) => (
                    <label
                      key={category.id}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all cursor-pointer text-left group',
                        formData.interests.includes(category.id)
                          ? 'border-electric-purple/50 bg-electric-purple/10'
                          : 'border-white/10 hover:border-electric-purple/30'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formData.interests.includes(category.id)}
                        onChange={() => toggleInterest(category.id)}
                        className="sr-only"
                      />
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: category.gradient }}>
                          <span className="text-lg">{category.icon === 'Brain' ? '🧠' : category.icon === 'Code' ? '🐍' : category.icon === 'Globe' ? '🌐' : category.icon === 'Shield' ? '🛡️' : category.icon === 'BarChart3' ? '📊' : category.icon === 'Palette' ? '🎨' : category.icon === 'Smartphone' ? '📱' : category.icon === 'Terminal' ? '💻' : category.icon === 'Cloud' ? '☁️' : category.icon === 'Cpu' ? '🔧' : category.icon === 'Gamepad2' ? '🎮' : '⛓️'}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white">{category.name}</p>
                          <p className="text-xs text-charcoal-300">{category.shortDescription}</p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
                {formData.interests.length === 0 && (
                  <p className="text-red-400 text-sm text-center">Please select at least one interest</p>
                )}
              </div>
            )}

            {currentStep === 1 && (
              <RadioGroup
                label="Experience Level"
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={(value) => setFormData(prev => ({ ...prev, experienceLevel: value }))}
                options={experienceLevels}
              />
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <p className="text-charcoal-300 text-center">Select all that apply (minimum 1)</p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {learningGoals.map((goal) => (
                    <label
                      key={goal.value}
                      className={cn(
                        'p-4 rounded-xl border-2 transition-all cursor-pointer text-center',
                        formData.learningGoals.includes(goal.value)
                          ? 'border-emerald-500/50 bg-emerald-500/10'
                          : 'border-white/10 hover:border-emerald-500/30'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={formData.learningGoals.includes(goal.value)}
                        onChange={() => toggleGoal(goal.value)}
                        className="sr-only"
                      />
                      <div className="flex flex-col items-center gap-2">
                        <Target className="w-8 h-8 text-electric-purple" />
                        <p className="font-medium text-white">{goal.label}</p>
                        <p className="text-xs text-charcoal-300">{goal.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
                {formData.learningGoals.length === 0 && (
                  <p className="text-red-400 text-sm text-center">Please select at least one goal</p>
                )}
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <RadioGroup
                  label="Time Commitment"
                  name="timeCommitment"
                  value={formData.timeCommitment}
                  onChange={(value) => setFormData(prev => ({ ...prev, timeCommitment: value }))}
                  options={timeCommitments}
                />
                <RadioGroup
                  label="Learning Preference"
                  name="learningPreference"
                  value={formData.learningPreference}
                  onChange={(value) => setFormData(prev => ({ ...prev, learningPreference: value }))}
                  options={learningPreferences}
                />
              </div>
            )}

            {currentStep === 4 && (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-6">
                  <Check className="w-10 h-10 text-emerald-400" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white mb-2">You're all set!</h3>
                <p className="text-charcoal-300 mb-8">We'll create your personalized learning roadmap based on:</p>
                <div className="grid sm:grid-cols-2 gap-4 text-left">
                  <div className="p-4 bg-charcoal-500/30 rounded-xl">
                    <p className="font-medium text-white mb-1">{formData.interests.length} interest(s) selected</p>
                    <p className="text-sm text-charcoal-300">{formData.interests.map(i => getSkillCategory(i)?.name).filter(Boolean).join(', ')}</p>
                  </div>
                  <div className="p-4 bg-charcoal-500/30 rounded-xl">
                    <p className="font-medium text-white mb-1">{formData.experienceLevel.charAt(0).toUpperCase() + formData.experienceLevel.slice(1)} level</p>
                    <p className="text-sm text-charcoal-300">{formData.timeCommitment} daily commitment</p>
                  </div>
                  <div className="p-4 bg-charcoal-500/30 rounded-xl">
                    <p className="font-medium text-white mb-1">{formData.learningGoals.length} goal(s)</p>
                    <p className="text-sm text-charcoal-300">{formData.learningGoals.join(', ')}</p>
                  </div>
                  <div className="p-4 bg-charcoal-500/30 rounded-xl">
                    <p className="font-medium text-white mb-1">{formData.learningPreference.charAt(0).toUpperCase() + formData.learningPreference.slice(1)} learning style</p>
                  </div>
                </div>
              </div>
            )}
          </Card>

          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={isFirstStep}
              leftIcon={<ArrowLeft className="w-4 h-4" />}
            >
              Back
            </Button>
            <Button
              onClick={handleNext}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              disabled={
                (currentStep === 0 && formData.interests.length === 0) ||
                (currentStep === 2 && formData.learningGoals.length === 0)
              }
            >
              {isLastStep ? 'Create My Roadmap' : 'Continue'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}