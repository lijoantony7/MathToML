import { Component, computed, inject, signal } from '@angular/core';
import { Lab } from './lab';
import {
  Dataset,
  parseCSV,
  numeric,
  validate,
  presets,
  format,
  rateLimit,
} from '../engine/dataset';
import { Graph } from './graph';
import { initial } from '../engine/regression';
type Draft = { x: string; y: string };
@Component({
  selector: 'dataset-manager',
  imports: [Graph],
  styles: [
    `
      :host {
        display: block;
        margin: 16px 0;
      }
      .bar {
        background: #18262f;
        padding: 12px 18px;
        border: 1px solid #324850;
        border-radius: 12px;
      }
      .bar b {
        overflow-wrap: anywhere;
      }
      dialog {
        width: min(850px, 96vw);
        max-height: 92dvh;
        background: #14222b;
        color: white;
        border: 1px solid #385260;
        border-radius: 18px;
        padding: clamp(14px, 3vw, 26px);
      }
      dialog::backdrop {
        background: #060d14cc;
      }
      h2 {
        margin: 0;
      }
      .grid {
        display: grid;
        grid-template-columns: 1fr 1.15fr;
        gap: 20px;
        margin: 16px 0;
      }
      .grid > * {
        min-width: 0;
      }
      input,
      select {
        padding: 9px;
        border: 1px solid #57707a;
        border-radius: 6px;
        background: #10191f;
        color: white;
        font-size: 16px;
        width: 100%;
        height: auto;
        margin: 0;
      }
      select {
        width: auto;
        max-width: 100%;
      }
      .entry {
        display: grid;
        grid-template-columns: 32px 1fr 1fr 36px;
        gap: 8px;
        align-items: center;
        margin: 6px 0;
        color: #c9dade;
      }
      .entry button {
        padding: 7px;
      }
      .rows {
        overflow: auto;
        max-height: 242px;
        padding: 3px;
      }
      input:focus-visible {
        outline-offset: 0;
      }
      .preview {
        background: #0d1922;
        border-radius: 10px;
        padding: 15px;
        overflow-wrap: anywhere;
      }
      .toolbar {
        margin-top: 16px;
      }
      small {
        font-size: 12px;
      }
      .warn {
        color: #ffc386;
        font-size: 15px;
      }
      button:disabled {
        cursor: default;
      }
      @media (max-width: 680px) {
        .actions {
          position: sticky;
          bottom: -14px;
          background: #14222b;
          padding: 10px 0;
          border-top: 1px solid #385260;
        }
        .actions .note {
          flex: 1;
          font-size: 12px;
        }
        .grid {
          gap: 12px;
        }
        .preview .note {
          font-size: 12px;
        }
        .preview {
          padding: 10px;
        }
        dialog {
          scroll-padding-bottom: 95px;
        }

        .grid {
          grid-template-columns: 1fr;
        }
        .rows {
          max-height: 180px;
        }
        .bar {
          gap: 8px;
        }
        .preview lab-graph {
          display: block;
          max-width: 290px;
          margin: auto;
        }
      }
    `,
  ],
  template: ` <section class="row bar">
      <b>{{ lab.name() }} · {{ lab.dataset().length }} points</b
      ><button (click)="open(dialog)">Manage data</button>
    </section>
    <dialog #dialog aria-labelledby="dataset-heading" (close)="cancelRead()">
      <div class="row">
        <h2 id="dataset-heading">Dataset manager</h2>
        <button (click)="dialog.close()">Cancel</button>
      </div>
      <div class="row toolbar">
        <select
          aria-label="Preset dataset"
          #choices
          [disabled]="reading()"
          (change)="choose(choices.value); choices.value = ''"
        >
          <option value="">Load a preset…</option>
          @for (p of presets; track p.name) {
            <option [value]="$index">{{ p.name }}</option>
          }
        </select>
        <input hidden type="file" accept=".csv,text/csv" #file (change)="upload(file)" />
        <button [disabled]="reading()" (click)="file.click()">Import CSV</button>
        <button [disabled]="reading()" (click)="blank()">Enter manually</button>
      </div>
      <p class="note">
        Use 2–500 rows of x,y numbers with an optional x,y header. CSV files up to 1 MB stay in this
        tab.
      </p>
      @if (error()) {
        <p class="warn" role="alert">{{ error() }}</p>
      }
      @if (reading()) {
        <p role="status">Reading CSV…</p>
      }
      <section class="grid">
        <div>
          <div class="entry"><span>#</span><b>x</b><b>y</b></div>
          <div class="rows" #rows>
            @for (row of draft(); track $index; let i = $index) {
              <div class="entry">
                <span>{{ i + 1 }}</span>
                @for (k of keys; track k) {
                  <input
                    [attr.aria-label]="k + ' row ' + (i + 1)"
                    [value]="row[k]"
                    [disabled]="reading()"
                    (input)="edit(i, k, field.value)"
                    #field
                  />
                }
                <button
                  [attr.aria-label]="'Remove row ' + (i + 1)"
                  [disabled]="reading()"
                  (click)="remove(i)"
                >
                  ×
                </button>
              </div>
            }
          </div>
          <button [disabled]="draft().length >= 500 || reading()" (click)="add(rows)">
            + Add row
          </button>
        </div>
        <div class="preview">
          <small>PREVIEW · {{ draft().length }} POINTS</small>
          @if (checked(); as view) {
            @if (view.data) {
              <lab-graph [data]="view.data" [state]="start" [gaps]="false" />
              <span class="note"
                >White dots are observations. The line starts at zero. Initial learning rate
                {{ view.rate }}.</span
              >
            } @else {
              <p class="warn" role="status">{{ view.issue }}</p>
            }
          }
        </div>
      </section>
      <div class="row actions">
        <span class="note">Applying starts a new model and clears training history.</span>
        <button
          class="btn"
          [disabled]="!checked().data || reading() || !!error()"
          (click)="apply(dialog)"
        >
          Apply dataset
        </button>
      </div>
    </dialog>`,
})
export class DatasetManager {
  lab = inject(Lab);
  presets = presets;
  keys = ['x', 'y'] as const;
  start = initial;
  draft = signal<Draft[]>([]);
  error = signal('');
  reading = signal(false);
  private version = 0;
  private name = '';
  checked = computed(() => {
    const data = this.draft().map((r) => ({ x: numeric(r.x), y: numeric(r.y) }));
    try {
      validate(data);
      return { data, rate: format(Math.min(0.05, rateLimit(data))) };
    } catch (e) {
      return { issue: (e as Error).message };
    }
  });
  open(dialog: HTMLDialogElement) {
    this.load(this.lab.dataset(), this.lab.name());
    dialog.showModal();
  }
  load(data: Dataset, name: string) {
    this.name = name;
    this.error.set('');
    this.draft.set(data.map((p) => ({ x: String(p.x), y: String(p.y) })));
  }
  choose(index: string) {
    if (index !== '') {
      const p = presets[Number(index)];
      this.load(p.data, p.name);
    }
  }
  blank() {
    this.custom([
      { x: '', y: '' },
      { x: '', y: '' },
    ]);
  }
  custom(rows: Draft[]) {
    this.name = 'Custom data';
    this.error.set('');
    this.draft.set(rows);
  }
  edit(i: number, key: keyof Draft, value: string) {
    const rows = this.draft().slice();
    rows[i] = { ...rows[i], [key]: value };
    this.custom(rows);
  }
  remove(i: number) {
    this.custom(this.draft().filter((_, j) => i !== j));
  }
  add(rows: HTMLElement) {
    this.custom([...this.draft(), { x: '', y: '' }]);
    requestAnimationFrame(() =>
      rows.querySelector<HTMLInputElement>('.entry:last-child input')?.focus(),
    );
  }
  cancelRead() {
    this.version++;
    this.reading.set(false);
  }
  async upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const id = ++this.version;
    this.reading.set(true);
    this.error.set('');
    try {
      if (file.size > 1000000) throw Error('Choose a CSV file up to 1 MB.');
      const data = parseCSV(await file.text());
      if (id === this.version) this.load(data, file.name);
    } catch (e) {
      if (id === this.version)
        this.error.set((e as Error).message + ' The previous draft is unchanged.');
    } finally {
      if (id === this.version) this.reading.set(false);
    }
  }
  apply(dialog: HTMLDialogElement) {
    const data = this.checked().data;
    if (!data || this.error() || this.reading()) return;
    this.lab.apply(data, this.name);
    dialog.close();
  }
}
