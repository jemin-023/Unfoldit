import type { DuView } from './case-view.ts';
import { addWorkingDays, type WorkCalendar } from './dates.ts';
import { addDays, parseDate } from './values.ts';

/** Explicit facts from a historical exercise. The caller has to establish the source and its scope. */
export type EducationComparison =
  | { kind: 'refund'; view: DuView; course: string; operativeEvent: 'request' | 'approval' | null; ruleVersion: string; depositMinor: number | null; deductionMinor: number | null }
  | { kind: 'certificate'; document: string; action: 'inspect' | 'retain'; clause: { documents: readonly string[]; retention: boolean } | null }
  | { kind: 'caution-money'; depositMinor: number | null; receiptMinor: number | null }
  | { kind: 'turnaround'; requestReceived: string | null; confirmedPayment: string | null; days: number }
  | { kind: 'advance-fees'; courseMonths: number | null; chargedMonths: number | null; permittedMonths: number | null }
  | { kind: 'prospectus'; purchase: 'compulsory' | 'optional' | 'silent' }
  | { kind: 'unsupported'; passage: string };

const amount = (value: number | null): value is number => value !== null && Number.isSafeInteger(value) && value >= 0;
const months = (value: number | null): value is number => amount(value) && value > 0;

export function compareEducation(input: EducationComparison) {
  switch (input.kind) {
    case 'refund': {
      const { view, course, operativeEvent, ruleVersion, depositMinor, deductionMinor } = input;
      if (!course.trim() || !operativeEvent || !ruleVersion.trim() || !view.reasons.length) return { status: 'missing' } as const;
      return {
        status: 'conditional',
        local: view.reasons,
        national: view.national.alternatives,
        applicability: view.national.state,
        depositMinor: amount(depositMinor) ? depositMinor : null,
        deductionMinor: amount(deductionMinor) ? deductionMinor : null,
        noticeRoles: view.notices,
      } as const;
    }
    case 'certificate':
      if (!input.clause?.documents.includes(input.document)) return { status: 'missing' } as const;
      return { status: input.action === 'inspect' || input.clause.retention ? 'matches' : 'differs' } as const;
    case 'caution-money':
      if (!amount(input.depositMinor) || !amount(input.receiptMinor)) return { status: 'missing' } as const;
      return { status: input.receiptMinor === input.depositMinor ? 'matches' : 'differs', paidMinor: input.receiptMinor } as const;
    case 'turnaround': {
      const received = parseDate(input.requestReceived ?? ''), paid = parseDate(input.confirmedPayment ?? '');
      const target = received && amount(input.days) ? addDays(received, input.days) : null;
      if (!target || (paid && received && paid < received)) return { status: 'missing' } as const;
      return { status: !paid ? 'missing' : paid <= target ? 'matches' : 'differs', target } as const;
    }
    case 'advance-fees': {
      const { courseMonths, chargedMonths, permittedMonths } = input;
      if (!months(courseMonths) || !months(chargedMonths) || !months(permittedMonths)) return { status: 'missing' } as const;
      return { status: chargedMonths <= Math.min(permittedMonths, courseMonths) ? 'matches' : 'differs' } as const;
    }
    case 'prospectus':
      return { status: input.purchase === 'silent' ? 'missing' : input.purchase } as const;
    case 'unsupported':
      return { status: 'unsupported', passage: input.passage } as const;
  }
}

export interface GrievanceEvents {
  committeeReceived?: string;
  studentReceivedDecision?: string;
  ombudspersonReceived?: string;
}

/** The three clocks in the bundled historical exercise, with their own triggering events. */
export function educationGrievanceClocks(events: GrievanceEvents, calendar: WorkCalendar | null) {
  const committee = parseDate(events.committeeReceived ?? '');
  const appeal = parseDate(events.studentReceivedDecision ?? '');
  const ombudsperson = parseDate(events.ombudspersonReceived ?? '');
  return {
    committee: { strength: 'preferred', unit: 'working-days', date: committee && calendar ? addWorkingDays(committee, 15, calendar) : null },
    appeal: { strength: 'limit', unit: 'calendar-days', date: appeal ? addDays(appeal, 15) : null },
    ombudsperson: { strength: 'handling-example', unit: 'calendar-days', date: ombudsperson ? addDays(ombudsperson, 30) : null },
  } as const;
}
