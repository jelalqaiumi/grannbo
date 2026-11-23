import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Input } from './Input';

const LABEL = 'E-post';
const HINT = 'Vi delar aldrig adressen.';
const ERROR = 'Ange en giltig e-postadress.';

describe('Input', () => {
  it('hittas med etiketten och använder id från props', () => {
    render(<Input label={LABEL} id="epost" />);
    expect(screen.getByLabelText('E-post')).toHaveAttribute('id', 'epost');
  });

  it('får ett eget id utan id i props, och aria-describedby bygger på det', () => {
    render(<Input label={LABEL} hint={HINT} />);
    const input = screen.getByLabelText('E-post');
    const id = input.getAttribute('id') ?? '';
    expect(id).not.toBe('');
    expect(input).toHaveAttribute('aria-describedby', `${id}-hint`);
    expect(document.getElementById(`${id}-hint`)).toHaveTextContent(HINT);
  });

  it('två fält utan id får olika id, och etiketterna pekar på rätt fält', () => {
    render(
      <>
        <Input label="E-post" />
        <Input label="Telefon" />
      </>,
    );
    const email = screen.getByLabelText('E-post');
    const phone = screen.getByLabelText('Telefon');
    expect(email).not.toBe(phone);
    expect(email.id).not.toBe('');
    expect(phone.id).not.toBe('');
    expect(email.id).not.toBe(phone.id);
  });

  it('id="" ger ett genererat id', () => {
    render(<Input label={LABEL} id="" hint={HINT} />);
    const input = screen.getByLabelText('E-post');
    expect(input.id).not.toBe('');
    expect(input).toHaveAttribute('aria-describedby', `${input.id}-hint`);
  });

  it('ref pekar på input-elementet', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input label={LABEL} ref={ref} />);
    expect(ref.current).toBe(screen.getByLabelText('E-post'));
    expect(ref.current?.tagName).toBe('INPUT');
  });

  it('hideLabel behåller namnet och ger etiketten sr-only', () => {
    const { container } = render(<Input label={LABEL} hideLabel />);
    expect(screen.getByRole('textbox', { name: 'E-post' })).toBeInTheDocument();
    expect(container.querySelector('label')).toHaveClass('sr-only');
  });

  it('utan hideLabel har etiketten inte sr-only', () => {
    const { container } = render(<Input label={LABEL} />);
    const label = container.querySelector('label');
    expect(label).not.toHaveClass('sr-only');
    expect(label).toHaveClass('text-sm', 'font-medium', 'text-primary-900');
  });

  it('ingen hint och inget fel', () => {
    render(<Input label={LABEL} id="epost" />);
    const input = screen.getByLabelText('E-post');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(document.getElementById('epost-hint')).toBeNull();
    expect(document.getElementById('epost-error')).toBeNull();
    expect(input).toHaveClass('border-neutral-500');
    expect(input).not.toHaveClass('border-danger-700');
  });

  it('bara hint', () => {
    render(<Input label={LABEL} id="epost" hint={HINT} />);
    const input = screen.getByLabelText('E-post');
    expect(input).toHaveAttribute('aria-describedby', 'epost-hint');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(document.getElementById('epost-error')).toBeNull();
  });

  it('bara fel', () => {
    render(<Input label={LABEL} id="epost" error={ERROR} />);
    const input = screen.getByLabelText('E-post');
    expect(input).toHaveAttribute('aria-describedby', 'epost-error');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveClass('border-danger-700');
    expect(input).not.toHaveClass('border-neutral-500');
    expect(document.getElementById('epost-hint')).toBeNull();
  });

  it('både hint och fel', () => {
    render(<Input label={LABEL} id="epost" hint={HINT} error={ERROR} />);
    const input = screen.getByLabelText('E-post');
    expect(input).toHaveAttribute('aria-describedby', 'epost-hint epost-error');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('hint="" och error="" ger samma resultat som när de saknas', () => {
    render(<Input label={LABEL} id="epost" hint="" error="" />);
    const input = screen.getByLabelText('E-post');
    expect(input).not.toHaveAttribute('aria-describedby');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(document.getElementById('epost-hint')).toBeNull();
    expect(document.getElementById('epost-error')).toBeNull();
    expect(input).toHaveClass('border-neutral-500');
    expect(input).not.toHaveClass('border-danger-700');
  });

  it('visar hint och fel med sina klasser, och felet har ingen role', () => {
    render(<Input label={LABEL} id="epost" hint={HINT} error={ERROR} />);
    const hint = document.getElementById('epost-hint');
    const error = document.getElementById('epost-error');
    expect(hint?.tagName).toBe('P');
    expect(hint).toHaveTextContent(HINT);
    expect(hint?.getAttribute('class')?.split(' ').sort()).toEqual([
      'text-neutral-600',
      'text-sm',
    ]);
    expect(error?.tagName).toBe('P');
    expect(error).toHaveTextContent(ERROR);
    expect(error?.getAttribute('class')?.split(' ').sort()).toEqual([
      'text-danger-700',
      'text-sm',
    ]);
    expect(error).not.toHaveAttribute('role');
  });

  it('hint och fel har sina id', () => {
    render(<Input label={LABEL} id="epost" hint={HINT} error={ERROR} />);
    expect(document.getElementById('epost-hint')).toHaveTextContent(HINT);
    expect(document.getElementById('epost-error')).toHaveTextContent(ERROR);
  });

  it('required ger texten (obligatoriskt) i namnet', () => {
    render(<Input label={LABEL} required />);
    const input = screen.getByRole('textbox', {
      name: 'E-post (obligatoriskt)',
    });
    expect(input).toBeRequired();
  });

  it('utan required är namnet exakt E-post', () => {
    render(<Input label={LABEL} />);
    const input = screen.getByRole('textbox', { name: 'E-post' });
    expect(input).not.toBeRequired();
  });

  it('nås med Tab och har fokusklasserna', async () => {
    const user = userEvent.setup();
    render(<Input label={LABEL} />);
    const input = screen.getByLabelText('E-post');
    await user.tab();
    expect(input).toHaveFocus();
    expect(input).toHaveClass(
      'focus-visible:outline-2',
      'focus-visible:outline-offset-2',
      'outline-primary-900',
    );
  });

  it('className hamnar på omslaget, inte på fältet', () => {
    const { container } = render(<Input label={LABEL} className="mt-4" />);
    const wrapper = container.firstElementChild;
    expect(wrapper?.getAttribute('class')?.split(' ').sort()).toEqual([
      'flex',
      'flex-col',
      'gap-1',
      'mt-4',
    ]);
    expect(screen.getByLabelText('E-post')).not.toHaveClass('mt-4');
  });

  it('Inputs egna aria-värden vinner över krockande props', () => {
    const conflicting: object = {
      'aria-describedby': 'annat',
      'aria-invalid': 'true',
    };
    render(<Input {...conflicting} label={LABEL} id="epost" hint={HINT} />);
    const input = screen.getByLabelText('E-post');
    expect(input).toHaveAttribute('aria-describedby', 'epost-hint');
    expect(input).not.toHaveAttribute('aria-invalid');
  });
});
