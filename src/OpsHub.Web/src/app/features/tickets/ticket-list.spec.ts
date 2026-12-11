import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { PagedResult, TicketListItem, TicketPriority, TicketStatus } from '../../core/api/models';
import { TicketsApi } from '../../core/api/tickets-api';
import { SessionService } from '../../core/auth/session.service';
import { TicketList, hasCriticalEdge } from './ticket-list';

function ticket(id: number, priority: TicketPriority, status: TicketStatus): TicketListItem {
  return {
    id,
    reference: `OPS-${String(id).padStart(6, '0')}`,
    title: `Ticket ${id}`,
    status,
    priority,
    category: { id: 1, name: 'Network' },
    requester: { id: 'r', displayName: 'Thandi Mokoena' },
    assignedAgent: null,
    createdAt: '2026-12-01T08:00:00Z',
    updatedAt: '2026-12-01T09:00:00Z',
  };
}

async function render(items: TicketListItem[]): Promise<HTMLElement> {
  const page: PagedResult<TicketListItem> = { items, page: 1, pageSize: 20, totalCount: items.length, totalPages: 1 };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: TicketsApi, useValue: { list: () => of(page), categories: () => of([]) } },
      {
        provide: SessionService,
        useValue: {
          isStaff: () => true,
          user: () => ({ id: 'a', email: 'sipho@marula.example', displayName: 'Sipho Ndlovu', role: 'SupportAgent' }),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(TicketList);
  await fixture.whenStable();
  return fixture.nativeElement;
}

describe('hasCriticalEdge', () => {
  it.each<[TicketStatus, boolean]>([
    ['Open', true],
    ['InProgress', true],
    ['WaitingForInformation', true],
    ['Resolved', false],
    ['Closed', false],
  ])('a Critical ticket that is %s has the edge: %s', (status, expected) => {
    expect(hasCriticalEdge({ priority: 'Critical', status })).toBe(expected);
  });

  it.each<TicketPriority>(['Low', 'Medium', 'High'])('a %s ticket never has the edge', (priority) => {
    expect(hasCriticalEdge({ priority, status: 'Open' })).toBe(false);
  });
});

describe('TicketList', () => {
  it('marks only active Critical rows, and still says Critical on resolved and closed ones', async () => {
    const root = await render([
      ticket(1, 'Critical', 'InProgress'),
      ticket(2, 'Critical', 'Resolved'),
      ticket(3, 'Critical', 'Closed'),
      ticket(4, 'High', 'Open'),
    ]);

    const rows = [...root.querySelectorAll('tbody tr')];
    expect(rows.map((row) => row.classList.contains('is-critical'))).toEqual([true, false, false, false]);
    for (const row of rows.slice(0, 3)) {
      expect(row.querySelector('app-priority-meter')?.textContent).toContain('Critical');
    }
  });
});
