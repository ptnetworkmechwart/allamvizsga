import { drawPoint } from '../math-helpers.js';

export function initP2Section2() {
  const canvas = document.getElementById('canvas-p2-s2');
  const ctx = canvas.getContext('2d');
  const tel = document.getElementById('p2-s2-telemetry');
  const btns = document.querySelectorAll('[data-p2-s2-step]');

  const steps = [
    {
      title: '1. lépés: Logikai hálózati keret (VPC / VNet)',
      detail: 'Izolált virtuális hálózat (Logical Network Perimeter), vSwitch, VLAN/VXLAN és NAT beállítása.',
      color: '#1e40af'
    },
    {
      title: '2. lépés: Virtuális szerver (VM) példányosítása',
      detail: 'Hypervisor (KVM/VMware/Hyper-V) vCPU + RAM kiosztása és OS Image indítása (Live Migration kész).',
      color: '#dc2626'
    },
    {
      title: '3. lépés: Adattároló csatolása (Cloud Storage)',
      detail: 'Tartós Block Storage (EBS), megosztott File (NFS/SMB) vagy API-s Object Storage (S3) csatolása.',
      color: '#0f766e'
    },
    {
      title: '4. lépés: Felügyelet & automatizálás (IaC)',
      detail: 'Monitorozás, riasztások és automatikus mentések aktiválása Infrastructure as Code alapon.',
      color: '#b45309'
    }
  ];

  let step = 0;
  let pulse = 0;

  btns.forEach((b) => {
    b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      step = Number(b.dataset.p2S2Step);
    });
  });

  function draw(dt) {
    pulse += dt * 3;
    const s = steps[step];
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer VPC boundary (step >= 0)
    ctx.strokeStyle = step === 0 ? '#1e40af' : '#94a3b8';
    ctx.lineWidth = step === 0 ? 3 : 1.6;
    ctx.setLineDash([7, 4]);
    ctx.strokeRect(24, 24, 552, 184);
    ctx.setLineDash([]);
    ctx.fillStyle = '#1e40af';
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText('Logical Network Perimeter (VPC / VNet + vSwitch + VLAN/VXLAN + NAT)', 36, 44);

    // Hypervisor + VM (step >= 1)
    if (step >= 1) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.08)';
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2;
      ctx.fillRect(48, 66, 220, 118);
      ctx.strokeRect(48, 66, 220, 118);
      ctx.fillStyle = '#b91c1c';
      ctx.font = '700 12px sans-serif';
      ctx.fillText('Hypervisor (KVM / VMware)', 60, 88);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#dc2626';
      ctx.fillRect(62, 102, 88, 66);
      ctx.strokeRect(62, 102, 88, 66);
      ctx.fillRect(164, 102, 88, 66);
      ctx.strokeRect(164, 102, 88, 66);
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px sans-serif';
      ctx.fillText('VM #1', 84, 130);
      ctx.fillText('VM #2', 186, 130);
      ctx.font = '500 10px sans-serif';
      ctx.fillText('vCPU/RAM', 78, 148);
      ctx.fillText('OS Image', 180, 148);
    }

    // Storage (step >= 2)
    if (step >= 2) {
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(268, 126);
      ctx.lineTo(334, 126);
      ctx.stroke();
      drawPoint(ctx, 300, 126, '#0f766e', 5 + Math.sin(pulse));

      ctx.fillStyle = 'rgba(15, 118, 110, 0.08)';
      ctx.strokeStyle = '#0f766e';
      ctx.fillRect(334, 66, 218, 118);
      ctx.strokeRect(334, 66, 218, 118);
      ctx.fillStyle = '#0f766e';
      ctx.font = '700 12px sans-serif';
      ctx.fillText('Cloud Storage Device', 348, 90);
      ctx.fillStyle = '#334155';
      ctx.font = '500 10.8px sans-serif';
      ctx.fillText('• Block (EBS) – Persistent DB', 348, 116);
      ctx.fillText('• File (NFS/SMB) – Megosztott', 348, 138);
      ctx.fillText('• Object (S3) – Média, API', 348, 160);
    }

    // Monitoring badge (step >= 3)
    if (step >= 3) {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(390, 28, 174, 24);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 10.5px sans-serif';
      ctx.fillText('✓ Monitorozás & Backup AKTÍV', 398, 44);
    }

    // Bottom detail
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.8;
    ctx.fillRect(24, 224, 552, 72);
    ctx.strokeRect(24, 224, 552, 72);
    ctx.fillStyle = s.color;
    ctx.font = '700 12.5px sans-serif';
    ctx.fillText(s.title, 36, 250);
    ctx.fillStyle = '#334155';
    ctx.font = '500 11px sans-serif';
    ctx.fillText(s.detail, 36, 274);

    tel.innerHTML = `<span class="tel-badge"><strong>${s.title}</strong></span><span class="tel-badge tel-good">${s.detail}</span>`;
  }

  return { draw };
}
