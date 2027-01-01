/// <reference types="vite/client" />

import { Card } from "../../../../packages/ui/themed/card.tsx";
import { DateField } from "../../../../packages/ui/themed/date-field.tsx";
import { Popover } from "../../../../packages/ui/themed/popover.tsx";
import { Select } from "../../../../packages/ui/themed/select.tsx";
import { Table } from "../../../../packages/ui/themed/table.tsx";
import { Tabs } from "../../../../packages/ui/themed/tabs.tsx";
import { Toggle } from "../../../../packages/ui/themed/toggle.tsx";
import { ToggleGroup } from "../../../../packages/ui/themed/toggle-group.tsx";
import "./analytics.css";
import script from "./analytics.js?raw";

// Daily counts for December, in catalogue order. Both views use the same local report.
const releases = [
  {
    name: "Night Signals",
    streams: [
      820, 640, 700, 780, 990, 1200, 910, 680, 600, 820, 910, 1370, 1660, 1300, 1440, 1060, 1160,
      1330, 1560, 1880, 1650, 1450, 1540, 1700, 1380, 1610, 2150, 2040, 2360, 2280, 3100,
    ],
    saves: [
      32, 38, 36, 45, 46, 87, 48, 31, 34, 32, 49, 82, 72, 97, 78, 56, 41, 76, 74, 89, 82, 71, 77,
      85, 61, 72, 109, 91, 88, 102, 134,
    ],
  },
  {
    name: "Slow Orbit",
    streams: [
      380, 500, 630, 540, 650, 760, 820, 660, 700, 780, 880, 950, 960, 760, 480, 520, 760, 680, 800,
      860, 940, 920, 840, 830, 640, 780, 810, 960, 850, 1020, 1400,
    ],
    saves: [
      27, 38, 21, 35, 48, 63, 76, 58, 50, 53, 60, 78, 73, 55, 47, 38, 54, 49, 59, 65, 57, 60, 50,
      48, 45, 58, 67, 59, 57, 63, 84,
    ],
  },
  {
    name: "Afterglow",
    streams: [
      130, 150, 160, 120, 190, 220, 310, 210, 310, 210, 290, 370, 350, 380, 360, 330, 540, 310, 450,
      460, 310, 350, 370, 450, 260, 680, 590, 500, 550, 720, 680,
    ],
    saves: [
      9, 13, 16, 10, 19, 21, 18, 16, 24, 16, 23, 27, 24, 29, 25, 23, 34, 29, 36, 37, 35, 25, 29, 33,
      24, 44, 51, 37, 48, 56, 50,
    ],
  },
];

const metrics = ["streams", "saves"] as const;
const sum = (values: number[]) => values.reduce((total, count) => total + count, 0);
const format = (count: number) => count.toLocaleString("en-US");

export function Analytics({ id }: { id: string }) {
  return (
    <section
      data-analytics=""
      aria-label="Release analytics"
      data-report={JSON.stringify(releases)}
    >
      <div class="report-heading">
        <h2>Release analytics</h2>
        <ToggleGroup aria-label="Reporting period" defaultValue={["14"]}>
          <Toggle value="7">7 days</Toggle>
          <Toggle value="14">14 days</Toggle>
        </ToggleGroup>
      </div>
      <div class="report-filters">
        <div>
          <label for={`${id}-release`}>Release</label>
          <Select.Root id={`${id}-release`} defaultValue="all">
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Item value="all">All releases</Select.Item>
            {releases.map(({ name }) => (
              <Select.Item value={name}>{name}</Select.Item>
            ))}
          </Select.Root>
        </div>
        <div>
          <label for={`${id}-ending`}>Ending on</label>
          <DateField.Root id={`${id}-ending`} min="2026-12-14" max="2026-12-31" required>
            <DateField.Input defaultValue="2026-12-31" />
            <DateField.Trigger />
          </DateField.Root>
        </div>
      </div>
      <p role="alert" hidden>
        Choose a date from 14 to 31 December 2026.
      </p>
      <div class="report-results">
        <Card.Root>
          <Card.Content>
            <Tabs.Root defaultValue="streams">
              <Tabs.List aria-label="Metric">
                <Tabs.Tab value="streams">Streams</Tabs.Tab>
                <Tabs.Tab value="saves">Saves</Tabs.Tab>
              </Tabs.List>
              {metrics.map((metric) => {
                const days = releases[0]![metric]
                  .map((_, i) => sum(releases.map((r) => r[metric][i]!)))
                  .slice(-14);
                const peak = Math.max(...days);
                return (
                  <Tabs.Panel value={metric} data-metric={metric}>
                    <div class="report-heading">
                      <strong data-total="" aria-live="polite">
                        {format(sum(days))}
                      </strong>
                      <Popover.Root>
                        <Popover.Trigger>Peak day</Popover.Trigger>
                        <Popover.Popup align="end">
                          <Popover.Title>Peak day</Popover.Title>
                          <Popover.Description>
                            <span data-peak="">{`Dec ${18 + days.indexOf(peak)} · ${format(peak)} ${metric}`}</span>
                          </Popover.Description>
                          <footer role="none">
                            <Popover.Close>Close</Popover.Close>
                          </footer>
                        </Popover.Popup>
                      </Popover.Root>
                    </div>
                    <div class="report-bars" role="list" aria-label={`Daily ${metric}`}>
                      {days.map((value, i) => (
                        <span
                          role="listitem"
                          aria-label={`Dec ${18 + i}: ${format(value)}`}
                          title={`Dec ${18 + i}: ${format(value)}`}
                          style={{ "block-size": `${(100 * value) / peak}%` }}
                        />
                      ))}
                    </div>
                    <div class="report-axis">
                      <span>Dec 18</span>
                      <span>Dec 31</span>
                    </div>
                  </Tabs.Panel>
                );
              })}
            </Tabs.Root>
          </Card.Content>
        </Card.Root>
        <Table.Root aria-label="Compare releases">
          <thead>
            <Table.Row>
              <Table.Head scope="col">Release</Table.Head>
              <Table.Head scope="col" align="end">
                Streams
              </Table.Head>
              <Table.Head scope="col" align="end">
                Saves
              </Table.Head>
            </Table.Row>
          </thead>
          <tbody>
            {releases.map((release) => (
              <Table.Row>
                <Table.Head scope="row">{release.name}</Table.Head>
                {metrics.map((metric) => (
                  <Table.Cell align="end">{format(sum(release[metric].slice(-14)))}</Table.Cell>
                ))}
              </Table.Row>
            ))}
          </tbody>
        </Table.Root>
      </div>
      <script innerHTML={script} />
    </section>
  );
}
