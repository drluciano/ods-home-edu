/**
 * Copy for problem submissions: the public /problems page, the submission form, and status labels.
 * Edit here to change wording without touching layout code.
 */

export const LONG_ANSWER_MAX = 5000;

/** How a problem moves from a submission to an ODS effort. Shown on /problems. */
export const problemStages = [
	{
		step: 'Submit',
		body:
			'Anyone with a valid login can tell us about a problem. Describe what is getting in the way, who it affects, and what it costs your mission today.'
	},
	{
		step: 'Review',
		body:
			'A problem manager reads every submission and checks that it lines up with the Commanding General’s priorities and fits the kind of work our teams take on.'
	},
	{
		step: 'Scope',
		body:
			'We dig in with you to find out whether there is a real problem worth investing in, with enough meat on the bone for an agile team to make a difference.'
	},
	{
		step: 'Select',
		body:
			'Selected problems move into discovery and framing, where product managers, designers, and engineers research the work, interview the people affected, and start shaping a solution.'
	}
];

/** What makes a strong submission. Shown on /problems. */
export const submissionTips = [
	{
		title: 'Lead with the pain',
		body:
			'Tell us what goes wrong and when, rather than the tool you think would fix it. A clear problem leaves room for the best answer.'
	},
	{
		title: 'Name the people',
		body:
			'The specific roles, sections, and units who live with the problem are the people we will want to sit down with first.'
	},
	{
		title: 'Show the cost',
		body:
			'Hours lost, steps repeated, decisions delayed, or readiness at risk all help us weigh one problem against another.'
	}
];

export type LongQuestionName =
	| 'description'
	| 'affected'
	| 'frequency'
	| 'impact'
	| 'workaround'
	| 'systems'
	| 'commercial'
	| 'comments';

export type LongQuestion = {
	name: LongQuestionName;
	label: string;
	help: string;
	optional?: boolean;
};

/** The long-answer questions on the form, in order. Each allows up to LONG_ANSWER_MAX characters. */
export const longQuestions: LongQuestion[] = [
	{
		name: 'description',
		label: 'Describe the problem',
		help:
			'Walk us through what is going wrong and how it gets in your team’s way. The more specific you are about the pain points, the better.'
	},
	{
		name: 'affected',
		label: 'Who runs into it?',
		help: 'Name the specific people, roles, sections, or units who deal with this problem.'
	},
	{
		name: 'frequency',
		label: 'How often does it come up?',
		help: 'For example every day, once a week, or every time you prepare for an exercise.'
	},
	{
		name: 'impact',
		label: 'How does it affect the mission?',
		help:
			'Tell us what it costs you, whether that is extra hours, wasted effort, slower decisions, or reduced readiness.'
	},
	{
		name: 'workaround',
		label: 'How are you handling it today?',
		help: 'Describe what your team does right now to work around the problem or push through it.'
	},
	{
		name: 'systems',
		label: 'Which systems of record or data sources are involved?',
		help: 'For example ATIS, IPPS-A, or Vantage.',
		optional: true
	},
	{
		name: 'commercial',
		label: 'Do you know of existing software that might solve it?',
		help:
			'Commercial or already fielded tools, such as Microsoft Teams, Excel, Power Apps, MS Project, Jira, or Vantage.',
		optional: true
	},
	{
		name: 'comments',
		label: 'Anything else we should know?',
		help: 'Context, links, or details the questions above did not cover.',
		optional: true
	}
];

export const problemStatusLabels = {
	SUBMITTED: 'Submitted',
	IN_REVIEW: 'In review',
	SCOPING: 'Scoping',
	SELECTED: 'Selected',
	DECLINED: 'Declined',
	WITHDRAWN: 'Withdrawn'
} as const;

export type ProblemStatusKey = keyof typeof problemStatusLabels;

/** One line per status for the submitter, so they know what is happening. */
export const problemStatusHelp: Record<ProblemStatusKey, string> = {
	SUBMITTED: 'We have your submission, and a problem manager will take a first look soon.',
	IN_REVIEW: 'A problem manager is checking it against the CG’s priorities and the kind of work ODS teams take on.',
	SCOPING: 'We are working out whether there is enough here to invest a team in, and may reach out with questions.',
	SELECTED: 'ODS is starting discovery and framing, so expect a team to contact you about interviews and research.',
	DECLINED: 'We are not taking this one on right now. Any note from the team appears below.',
	WITHDRAWN: 'You withdrew this submission.'
};

/** Submitters can withdraw only before scoping starts. */
export const withdrawableStatuses: readonly ProblemStatusKey[] = ['SUBMITTED', 'IN_REVIEW'];

export const applicationStatusLabels = {
	SUBMITTED: 'Submitted',
	IN_REVIEW: 'In review',
	INTERVIEW: 'Interview',
	SELECTED: 'Selected',
	NOT_SELECTED: 'Not selected',
	WITHDRAWN: 'Withdrawn'
} as const;

export type ApplicationStatusKey = keyof typeof applicationStatusLabels;
