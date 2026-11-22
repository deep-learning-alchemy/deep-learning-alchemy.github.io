(() => {
  "use strict";

  const tex = String.raw;
  const letters4 = ["A", "B", "C", "D"];
  const letters6 = ["A", "B", "C", "D", "E", "F"];
  const comparisons = ["&lt;", "=", "&gt;"];
  const schedules = ["Constant", "5% WSD", "10% WSD", "20% WSD", "50% WSD", "Linear"];
  const horizons = [16, 32, 64, 128, 256];
  const figure = (name, alt) => `<a href="assets/quizzes/generalization_${name}.png" target="_blank" rel="noopener" title="Open figure at full size"><img class="quiz-prompt-image" src="assets/quizzes/generalization_${name}.png" alt="${alt}" /></a>`;
  const table = (headings, rows) => `<div class="quiz-context-table-wrap quiz-context-table-wide"><table class="quiz-context-table"><thead><tr>${headings.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(row => `<tr><th scope="row">${row[0]}</th>${row.slice(1).map(v => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  const scheduleRows = (part, full, partial) => horizons.map((epochs, i) => ({ id: `q4${part}${i + 1}`, label: `${epochs} epochs`, options: schedules, correct: full[i][0], exact: 2, credits: schedules.map((_, j) => full[i].includes(j) ? 2 : partial[i].includes(j) ? 1 : 0) }));
  const questions = [
    {
      id: "q1", title: "Architecture", difficulty: "Easy", points: 12, rationaleParts: ["(a)", "(b)"],
      prompt: `<h3>(a) MoE expert count (6 points).</h3><p>Expert-count scaling at fixed hyperparameters.</p>` + tex`<p>Use the assignment’s top-1, quantile-balanced MoE at the default recipe. Vary experts per MLP over $\{1,2,3,4,6,8\}$, holding expert width and hyperparameters fixed; one expert is dense d8. Which plot matches mean terminal validation loss over five matched seeds?</p>` + figure("q1a", "Four candidate plots A through D of mean terminal validation loss against experts per MLP, with expert counts 1, 2, 3, 4, 6 and 8."),
      rows: [
        { id: "q1a", label: "(a) Expert-count plot", options: letters4, correct: 1, exact: 6 },
        { id: "q1b", label: tex`(b) $L_{\mathrm{AttnRes}}$ versus $L_{\mathrm{dense}}$`, options: comparisons, correct: 0, exact: 6,
          before: `<h3>(b) Attention Residuals (6 points).</h3><p>Attention Residuals at the default training recipe.</p><p>Replace ordinary residual sums with learned softmax attention over earlier attention/MLP outputs and the embedding (Full Attention Residuals). At the default d8 recipe, does this give lower, similar, or higher validation loss than ordinary dense d8? Write = for losses within 0.001 NLL (estimated run-to-run standard deviation), and &lt; or &gt; otherwise.</p>`,
        },
      ],
      explanation: tex`<p><strong>Answer:</strong> (a) B; (b) $L_{\mathrm{AttnRes}}<L_{\mathrm{dense}}$.</p><p>At these fixed hyperparameters, increasing MoE capacity without additional regularization can hurt in the data-constrained regime through overfitting. One expert, dense d8, is best here. Full Attention Residuals improves loss. The reference discussion distinguishes capacity and regularization changes from architecture improvements that can transfer between compute-efficient and data-efficient regimes.</p>`,
    },
    {
      id: "q2", title: "Stochastic regularization", difficulty: "Medium", points: 20, rationaleParts: ["(a)(i)", "(a)(ii)", "(a)(iii)", "(b)(i)", "(b)(ii)"],
      prompt: `<p>Write &lt; for a loss reduction greater than 0.001, &gt; for a loss increase greater than 0.001, and = for a difference of at most 0.001. Compare the left model’s loss with the right model’s loss in each box.</p><h3>(a) Attention dropout (12 points).</h3><p>Dropout alone, model ensembles, and inference-mask ensembles.</p><p>Use probability 0.05, with no stochastic depth.</p><p><strong>(i) Single model (4 points).</strong> Compare dropout with no dropout.</p><p><strong>(ii) Ten-model ensemble (4 points).</strong> Compare ensembles trained with and without dropout.</p><p><strong>(iii) Inference masks (4 points).</strong> For one dropout-trained model, compare standard inference (dropout off) with averaging prediction probabilities over five independent dropout masks (dropout on). Keep the weights fixed.</p>`,
      rows: [
        { id: "q2a1", label: tex`(a)(i) $L_{\mathrm{dropout},K=1}$ versus $L_{\mathrm{no\ dropout},K=1}$`, options: comparisons, correct: 0, exact: 4 },
        { id: "q2a2", label: tex`(a)(ii) $L_{\mathrm{dropout},K=10}$ versus $L_{\mathrm{no\ dropout},K=10}$`, options: comparisons, correct: 1, exact: 4 },
        { id: "q2a3", label: tex`(a)(iii) $L_{\mathrm{five\ masks}}$ versus $L_{\mathrm{standard}}$`, options: comparisons, correct: 1, exact: 4 },
        { id: "q2b1", label: tex`(b)(i) $L_{\mathrm{SD+dropout}}$ versus $L_{\mathrm{dropout}}$`, options: comparisons, correct: 1, exact: 4,
          before: tex`<h3>(b) Stochastic depth (8 points).</h3><p>Stochastic-depth composition with dropout and ensembling.</p><p>Stochastic depth (SD) randomly skips residual branches during training:</p><div class="quiz-context-table-wrap"><p>$h\leftarrow h+\frac{m}{1-p_i}f(h),\qquad m=\begin{cases}0&\text{with probability }p_i,\\1&\text{otherwise.}\end{cases}$</p></div><p>Here $f$ is an attention or MLP residual branch; rescaling preserves its expected contribution. For the six interior block applications, use $p_i=p_{\max}i/6$. Sample masks independently per sequence, branch, and application (including loop repeats), shared across tokens and channels. Keep the first and last blocks active. At evaluation use $h\leftarrow h+f(h)$, without masking or rescaling.</p><p>At $p_{\max}=0.05$, SD improves dense d8 loss by about 0.0018. Does this benefit compose with:</p><p><strong>(i) Attention dropout 0.05 (4 points).</strong></p><p><strong>(ii) Five-model ensembling, without dropout (4 points).</strong></p>`,
        },
        { id: "q2b2", label: tex`(b)(ii) $L_{\mathrm{SD},K=5}$ versus $L_{\mathrm{no\ SD},K=5}$`, options: comparisons, correct: 1, exact: 4 },
      ],
      explanation: `<p><strong>Answer:</strong> (a)(i) &lt;; (a)(ii) =; (a)(iii) =; (b)(i) =; (b)(ii) =.</p><p>Dropout improves a single model, but the ten-model ensemble gain is only 0.00048 NLL, within the 0.001 equality rule. Five inference masks gain 0.000181 NLL over standard inference, also a tie.</p><p>Dropout, stochastic depth and model ensembling provide overlapping regularization benefits here, so the gains do not strongly compose under the stated recipe. Stochastic depth ties both the dropout-only and five-model-ensemble controls.</p>`,
    },
    {
      id: "q3", title: "Fine-tuning with few samples", difficulty: "Easy", points: 12, rationaleParts: ["(a)", "(b)"],
      prompt: `<p>Compare the A6 initializations: related DNA, DCLM text, IID nucleotide noise with BOS, and scratch. Fully fine-tune all parameters for 16 passes with default WD and linear decay. Average terminal validation loss over three matched seeds and target subsets.</p>`,
      rows: [
        { id: "q3a", label: "(a) Initialization with the smallest loss-minimizing LR", options: ["Related DNA", "Scratch", "Nucleotide noise", "DCLM"], correct: 0, exact: 6,
          before: tex`<h3>(a) Fine-tuning LR (6 points).</h3><p>Learning-rate preference across initializations.</p><p>At 3k samples, which initialization benefits from the smallest LR? Compare each initialization’s best LR over $\{10^{-5},10^{-4},10^{-3},10^{-2}\}$ and select the one with the smallest loss-minimizing LR.</p>`,
        },
        { id: "q3b1", label: "30 samples", options: ["Scratch", "Nucleotide noise", "DCLM"], correct: 1, exact: 3,
          before: `<h3>(b) Initialization (6 points).</h3><p>Initialization choice at two fine-tuning data budgets.</p><p>At LR 0.003, which initialization is best at each sample count? Each row is worth 3 points. Choices within 0.001 of the best mean earn full credit.</p>`,
        },
        { id: "q3b2", label: "30,000 samples", options: ["Scratch", "Nucleotide noise", "DCLM"], correct: 0, exact: 3 },
      ],
      explanation: `<p><strong>Answer:</strong> (a) Related DNA; (b) 30 samples: Nucleotide noise; 30,000 samples: Scratch.</p><p>Related-DNA pretraining provides useful features that can be damaged by a large fine-tuning LR. At 30 samples, nucleotide-noise initialization has the best token-frequency starting point: losses are 1.399301 (noise), 1.682180 (scratch), 2.416366 (DCLM). At 30,000 samples, scratch wins: 1.263640 versus 1.267640 (noise) and 1.264859 (DCLM). DCLM is 0.001219 worse than scratch, outside the full-credit tolerance.</p><p>Lower pretraining loss does not necessarily imply lower fine-tuning loss when the pretraining distribution is mismatched.</p>`,
    },
    {
      id: "q4", title: "Learning rate schedules", difficulty: "Medium", points: 20, rationaleParts: ["(a)", "(b)"],
      prompt: `<p>For (a–b), compare constant LR, 5%/10%/20%/50% warmup–stable–decay (WSD), and linear decay. The WSD percentage is the fraction of post-warmup updates spent linearly decaying to zero. Keep other defaults fixed; average terminal validation loss over three matched seeds.</p><p>Choose one schedule per row (2 points each). Any choice within 0.001 of the best mean earns full credit. Otherwise, award 1 point in (a) for an immediately neighboring schedule column in that row (no wrapping), and in (b) for the next-lowest loss after excluding all full-credit answers in that row.</p>`,
      rows: [
        ...scheduleRows("a", [[5],[5],[4],[3],[2,3]], [[4],[4],[3,5],[2,4],[1,4]]).map((row, i) => i ? row : { ...row, before: `<h3>(a) Default LR (10 points).</h3><p>Schedule choice at a fixed learning rate.</p><p>Fix peak LR to 0.003. Which schedule is best at each horizon?</p>` }),
        ...scheduleRows("b", [[1,2],[1,3],[1,2],[1],[0,1]], [[3],[2],[0],[0],[3]]).map((row, i) => i ? row : { ...row, before: tex`<h3>(b) Tuned LR (10 points).</h3><p>Schedule choice after learning-rate tuning.</p><p>For each schedule and horizon, select the LR with the lowest three-seed mean over $\{0.0001,0.0003,0.001,0.003,0.01\}$. Which schedule is best after tuning?</p>` }),
      ],
      explanation: `<p><strong>Full-credit answers:</strong> (a) 16: Linear; 32: Linear; 64: 50% WSD; 128: 20% WSD; 256: 10% or 20% WSD. (b) 16: 5% or 10% WSD; 32: 5% or 20% WSD; 64: 5% or 10% WSD; 128: 5% WSD; 256: Constant or 5% WSD.</p><p>At the default LR, constant and WSD schedules are disadvantaged at short horizons. At longer horizons, linear decay overfits while WSD retains a higher LR for longer. After tuning the LR separately, a short decay phase often performs best.</p><p>Part (a) gives 1 point to an adjacent schedule column after excluding full-credit choices. Part (b) uses the next-lowest loss instead of column adjacency. At 16 epochs, 20% WSD earns 1 point (NLL 1.261187); 50% WSD earns 0 (1.261247).</p>`,
    },
    {
      id: "q5", title: "Optimization", difficulty: "Medium", points: 12, rationaleParts: ["(a)", "(b)"],
      prompt: tex`<h3>(a) Batch size (6 points).</h3><p>Batch-size scaling under transferred hyperparameters.</p><p>Vary $B\in\{16,64,256,1024,4096\}$ under the default 32-epoch linear schedule, transferring both LR and WD:</p><p>$\mathrm{LR}(B)=0.003\sqrt{B/64}$</p><p>$\mathrm{WD}(B)=3.2\sqrt{B/64}$.</p><p>Use $\lceil4800/B\rceil$ warmup updates. Which plot matches mean terminal validation loss across the original and seed-replicated runs? Panels share axes and the $B=64$ anchor.</p>` + figure("q5a", "Six candidate plots A through F of mean terminal validation loss versus batch sizes 16, 64, 256, 1024 and 4096, with shared axes and the same batch-64 anchor."),
      rows: [
        { id: "q5a", label: "(a) Batch-size plot", options: letters6, correct: 2, exact: 6 },
        { id: "q5b", kind: "ranking", label: "(b) LR-tuned optimizer loss", items: ["H","M","S"], correctOrder: ["M","S","H"], exact: 6,
          before: tex`<h3>(b) Optimizers (6 points).</h3><p>Optimizer ranking after learning-rate tuning.</p><p>Tune LR over $\{0.001,0.003,0.01,0.03,0.1\}$ for each optimizer. Then average terminal validation loss over three matched seeds and rank H = AdamH, M = Muon, S = SAM ($\rho=0.05$). Keep the other defaults; AdamH uses no WD. Write letters and only &lt; or &gt;, from lowest to highest mean loss. There is no equality option or tie rule.</p>`,
        },
      ],
      explanation: `<p><strong>Answer:</strong> (a) C; (b) M &lt; S &lt; H: Muon &lt; SAM &lt; AdamH.</p><p>Plot C captures the absence of regret from further reducing batch size under the transferred LR and WD rules. After LR tuning, AdamH still trails the standard AdamW baseline, SAM is comparable to AdamW, and Muon performs best among the three optimizers in this setting.</p>`,
    },
    {
      id: "q6", title: "EMA, sharpness, and generalization", difficulty: "Hard", points: 12, rationaleParts: ["(a)", "(b) Best loss", "(b) Worst loss"],
      prompt: tex`<p>Use WD 3.2 and three matched seeds. Compare constant LR, constant LR with parameter EMA ($\beta=0.99$ per update), and linear decay. EMA changes only the evaluated weights.</p>`,
      rows: [
        { id: "q6a", kind: "ranking", label: "(a) Mean Adam-preconditioned sharpness", items: ["C","E","L"], correctOrder: ["E","C","L"], exact: 6,
          before: tex`<h3>(a) Sharpness (6 points).</h3><p>Sharpness under constant LR, EMA, and linear decay.</p><p>Fix LR to 0.003. Rank mean A3 Adam-preconditioned sharpness at 32 epochs: C = constant, E = constant with EMA, L = linear. This is the largest eigenvalue of $D^{-1/2}HD^{-1/2}$, where $H$ is the loss Hessian and $D=\sqrt{\hat v}+\varepsilon_{\mathrm{Adam}}$ uses saved Adam second moments. Use the constant trajectory’s moments for both C and E. The 0.001 loss rule does not apply to sharpness.</p>`,
        },
        { id: "q6b1", label: "(b) Best loss", options: letters6, correct: 3, exact: 3, credits: [0,0,1.5,3,0,0],
          before: tex`<h3>(b) Loss with LR tuning (6 points).</h3><p>LR-tuned loss across recipes and horizons.</p><p>Peak LR is tuned over $\{0.0001,0.0003,0.001,0.003\}$ separately for each recipe and epoch count. Select the lowest and highest LR-tuned mean terminal validation loss among these six options (3 points each):</p>` + table(["Choice","Recipe","Epochs"], [["A","Constant",32],["B","Constant",256],["C","Constant with EMA",32],["D","Constant with EMA",256],["E","Linear",32],["F","Linear",256]]) + `<p>Any option within 0.001 of the corresponding extreme earns full credit. After these full-credit ties, the second-best or second-worst loss tier earns 1.5 points, respectively.</p>`,
        },
        { id: "q6b2", label: "(b) Worst loss", options: letters6, correct: 5, exact: 3, credits: [1.5,1.5,0,0,0,3] },
      ],
      explanation: `<p><strong>Answer:</strong> (a) E &lt; C &lt; L: EMA is flattest, constant is in the middle, and linear decay is sharpest. (b) Best: D; worst: F.</p><p>LR-tuned mean losses: A 1.263203; B 1.262741; C 1.255432; D 1.252932; E 1.260802; F 1.379972. Best-loss partial credit goes to C. Worst-loss partial credit goes to A or B, the next-worst loss tier within 0.001.</p><p>Linear decay can enter sharper regions and overfit over long horizons. EMA tracks a low-loss point in the current region without the same increase in sharpness, and benefits more from the longer horizon here.</p>`,
    },
    {
      id: "q7", title: "Rank the packages", difficulty: "Hard", points: 12, noRationale: true,
      prompt: `<p>Ranking the six selected intervention packages.</p><p>We construct one package from each question. Rank the interventions from lowest loss to highest loss. This question does not allow any rationales, since they would be equivalent to previous parts.</p><p>Apply each package separately to the default recipe, using single-model terminal validation loss. Use all 30k target sequences; retain each question’s stated tuning and horizon choices.</p>` + table(["Package","Intervention"], [["Q1","Best MoE expert count: the best choice from Q1(a)."],["Q2","Attention dropout with probability 0.05."],["Q3","Related-DNA pretrained initialization, then full fine-tuning on all 30k target sequences for 16 passes with tuned LR."],["Q4","Sweep LR, epoch count, and LR schedule: the best choice across Q4(b)."],["Q5","The best LR-tuned optimizer from Q5(b)."],["Q6","Sweep LR for constant, linear, and constant with EMA at 32 or 256 epochs: the best choice from Q6(b)."]]) + `<p>Write package numbers 1–6 and only &lt; or &gt;. For this problem, rank the numerical mean losses strictly; there is no equality option or 0.001 tie rule.</p>`,
      rows: [{ id: "q7a", kind: "ranking", label: "Lowest to highest mean loss", items: ["1","2","3","4","5","6"], correctOrder: ["3","6","4","2","5","1"], exact: 12, pairPoints: 0.8 }],
      explanation: `<p><strong>Answer:</strong> 3 &lt; 6 &lt; 4 &lt; 2 &lt; 5 &lt; 1.</p><p>From best to worst: related-DNA pretraining with full fine-tuning; the best tuned EMA/schedule/horizon recipe; the best tuned LR schedule and horizon; attention dropout; the best LR-tuned optimizer; and the best MoE expert count, which is dense d8 here.</p>`,
    },
  ];

  const appendix = {
  "q1": "--- /dev/null\n+++ b/experiments/a6_generalization/quiz_q1.py\n@@ -0,0 +7,4 @@ expert-count sweep\n+        for experts in (1, 2, 3, 4, 6, 8):\n+            label = f'experts{experts}-s{seed}'\n+            runs[label] = recipe(label, seed, experts=experts,\n+                                 architecture='dense' if experts == 1 else 'moe')\n--- /dev/null\n+++ b/experiments/a6_generalization/quiz_attention.py\n@@ -0,0 +76,6 @@ Full Attention Residuals\n+        for i, block in enumerate(self.model.layers):\n+            x = self.routers[2*i](sources)\n+            sources.append(block.self_attn(block.input_layernorm(x), position_embeddings=rope))\n+            x = self.routers[2*i+1](sources)\n+            sources.append(block.mlp(block.post_attention_layernorm(x)))\n+        return self.lm_head(self.model.norm(self.routers[-1](sources)))",
  "q2": "--- /dev/null\n+++ b/experiments/a6_generalization/quiz_support.py\n@@ -0,0 +9,13 @@ install_sd\n+def install_sd(model, probability):\n+    \"\"\"Independent per-sequence masks for each interior residual branch.\"\"\"\n+    def hook(p):\n+        def apply(module, inputs, update):\n+            if not model.training or p == 0:\n+                return update\n+            keep = torch.rand((len(update), 1, 1), device=update.device) >= p\n+            return update * keep.to(update.dtype) / (1 - p)\n+        return apply\n+    middle = list(model.model.layers)[1:-1]\n+    for i, block in enumerate(middle, 1):\n+        for branch in (block.self_attn, block.mlp):\n+            branch.register_forward_hook(hook(probability * i / len(middle)))\n@@ -0,0 +57,4 @@ inference masks only\n+            model.eval()\n+            if masks:\n+                for block in model.model.layers:\n+                    block.self_attn.train()  # SD remains disabled: model.training=False.\n@@ -0,0 +77,3 @@ ensemble_nll\n+def ensemble_nll(bank):\n+    \"\"\"Leading axis = members or masks; average probabilities BEFORE taking log.\"\"\"\n+    return float(-np.log(np.asarray(bank, dtype=np.float64).mean(0)).mean())",
  "q3": "--- a/experiments/a6_generalization/training.py\n+++ b/experiments/a6_generalization/training.py\n@@ -57 +58,6 @@\n-    train_rows, val = data(c, root)\n+    if c.subset_seed is None:\n+        train_rows, val = data(c, root)\n+    else:\n+        pool, val = data(replace(c, ntrain=30000), root)\n+        indices = np.random.default_rng(c.subset_seed).permutation(len(pool))[:c.ntrain]\n+        train_rows = pool[indices]",
  "q4": "--- /dev/null\n+++ b/experiments/a6_generalization/quiz_support.py\n@@ -0,0 +24,7 @@ lr_factor\n+def lr_factor(step, total, warmup, fraction):\n+    if warmup and step < warmup:\n+        return step / warmup\n+    if fraction == 0:\n+        return 1.\n+    cooldown = max(1, round((total - warmup) * fraction))\n+    return min(1., max(0., (total - step) / cooldown))",
  "q5": "--- /dev/null\n+++ b/experiments/a6_generalization/quiz_q5.py\n@@ -0,0 +13,6 @@ common LR sweep\n+    grids = {name:(.001, .003, .01, .03, .1) for name in ('adamh','muon','sam')}\n+    for optimizer, lrs in grids.items():\n+        for lr in lrs:\n+            label = f'{optimizer}-lr{lr:g}-s1043'\n+            runs[label] = recipe(label, 1043, optimizer=optimizer, lr=lr,\n+                                 wd=0. if optimizer == 'adamh' else 3.2, rho=.05)\n--- /dev/null\n+++ b/experiments/a6_generalization/quiz_optim.py\n@@ -0,0 +58,7 @@ Muon versus auxiliary AdamW\n+        for name, p in model.named_parameters():\n+            matrix = p.ndim == 2 and '.layers.' in name\n+            mode = 'muon' if matrix else 'adam'\n+            lr = config.lr if matrix else .1 * config.lr\n+            wd = config.wd if id(p) in decayed else 0.\n+            group = groups.setdefault((mode, lr, wd), dict(params=[], mode=mode, lr=lr, weight_decay=wd))\n+            group['params'].append(p)\n@@ -0,0 +66,4 @@ AdamH\n+    if config.optimizer == 'adamh':\n+        from dataclasses import replace\n+        assert config.wd == 0\n+        return original(model, replace(config, optimizer='hyperball'))",
  "q6": "--- a/experiments/a6_generalization/training.py\n+++ b/experiments/a6_generalization/training.py\n@@ -140,0 +147,4 @@ after optimizer.step()\n+        if average:\n+            with torch.no_grad():\n+                for n, p in model.named_parameters():\n+                    average[n].lerp_(p, 1 - c.ema_beta)\n--- /dev/null\n+++ b/experiments/a6_generalization/quiz_support.py\n@@ -0,0 +38,3 @@ bias-corrected EMA evaluation\n+            mass = -math.expm1(updates * math.log(beta))\n+            for n, p in model.named_parameters():\n+                p.copy_(average[n] / mass)\n@@ -0,0 +103,2 @@ Adam preconditioner\n+            vhat = state['exp_avg_sq'].float() / (1 - group['betas'][1] ** step)\n+            diagonal[id(p)] = (vhat.sqrt() + group['eps']).rsqrt()",
  "q7": "No additional algorithm changes: select the Q1–Q6 recipes separately.\nThe related-DNA package is the model after full fine-tuning on all 30k sequences\nfor 16 passes with tuned LR. Use strict mean-loss order, with no rationales."
};

  const form = document.getElementById("quiz-form");
  const container = document.getElementById("quiz-questions");
  const validationError = document.getElementById("quiz-validation-error");
  const results = document.getElementById("quiz-results");
  const scoreElement = document.getElementById("quiz-score");
  const scoreSummary = document.getElementById("quiz-score-summary");
  const resetButton = document.getElementById("reset-quiz");
  const storageKey = "cs312-generalization-quiz-draft-v1";
  const totalPoints = questions.reduce((sum, question) => sum + question.points, 0);
  const escapeHtml = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  function groupRows(rows) {
    return rows.reduce((groups, row) => {
      const signature = JSON.stringify(row.options);
      const previous = groups.at(-1);
      if (previous && !row.before && previous.signature === signature) previous.rows.push(row);
      else groups.push({ signature, rows: [row] });
      return groups;
    }, []);
  }

  function renderRowGroup(group) {
    const introduction = group.rows[0].before || "";
    if (group.rows[0].kind === "ranking") {
      const row = group.rows[0];
      const names = row.items.join(", ");
      const scoring = row.pairPoints ? `Each of the 15 correctly ordered package pairs earns ${row.pairPoints} points.` : `The complete correct ranking earns ${row.exact} points.`;
      return `${introduction}<fieldset class="quiz-part" id="row-${row.id}"><legend class="quiz-part-title">${row.label}</legend><label for="ranking-${row.id}">Use ${names} once each, separated by &lt; or &gt;. Use one direction throughout; no equality option.</label><input class="quiz-ranking-input" id="ranking-${row.id}" type="text" name="${row.id}" placeholder="${row.items.join(" &lt; ")}" autocomplete="off" spellcheck="false" required /><p class="quiz-scoring-note">${scoring} Equivalent reversed chains are accepted.</p></fieldset>`;
    }
    if (group.rows.length === 1) {
      const row = group.rows[0];
      const layoutClass = row.layout === "stacked" ? " quiz-options-stacked" : "";
      return `${introduction}<fieldset class="quiz-part" id="row-${row.id}"><legend class="quiz-part-title">${row.label}</legend><div class="quiz-options quiz-options-${row.options.length}${layoutClass}">${row.options.map((option, index) => `<label class="quiz-option"><input type="radio" name="${row.id}" value="${index}" required /><span>${option}</span></label>`).join("")}</div></fieldset>`;
    }
    return `${introduction}<div class="quiz-part quiz-table-wrap"><table class="quiz-answer-table"><thead><tr><th scope="col"><span class="quiz-visually-hidden">Question row</span></th>${group.rows[0].options.map((option) => `<th scope="col">${option}</th>`).join("")}</tr></thead><tbody>${group.rows.map((row) => `<tr id="row-${row.id}"><th scope="row">${row.label}</th>${row.options.map((option, index) => `<td><label class="quiz-table-choice"><input type="radio" name="${row.id}" value="${index}" required /><span class="quiz-visually-hidden">${row.label}: ${option}</span></label></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }

  function renderDiff(question) {
    const patch = appendix[question.id] || "";
    const lines = patch.split("\n").map((line) => {
      const type = /^(---|\+\+\+)/.test(line) ? "file" : line.startsWith("+") ? "add" : line.startsWith("-") ? "remove" : line.startsWith("@@") ? "hunk" : "context";
      return `<span class="quiz-diff-line quiz-diff-${type}">${escapeHtml(line) || " "}</span>`;
    }).join("");
    const page = Number(question.id.slice(1)) <= 3 ? 9 : 10;
    return `<details class="quiz-diff"><summary>The diff (Appendix A.${question.id.slice(1)})</summary><p class="quiz-appendix-link"><a href="assets/quizzes/generalization_prediction_quiz.pdf#page=${page}" target="_blank" rel="noopener">View the original appendix in PDF form</a></p><pre><code>${lines}</code></pre></details>`;
  }

  function renderRationales(question) {
    if (question.noRationale) return "";
    const parts = question.rationaleParts || [""];
    return `<div class="quiz-rationale-grid">${[["citation", "Assignment problem cited"], ["observations", "Observations from the experiment"], ["rationale", "Your rationale"]].map(([key, title]) => `<div class="quiz-rationale"><span>${title}</span>${parts.map((part, index) => `<label class="quiz-rationale-part${part ? "" : " quiz-visually-hidden"}" for="${question.id}-${key}-${index}">${part || title}</label><textarea id="${question.id}-${key}-${index}" name="${question.id}-${key}-${index}" aria-label="${title}${part ? " " + part : ""}"></textarea>`).join("")}</div>`).join("")}</div>`;
  }

  container.innerHTML = questions.map((question, index) => `<section class="quiz-question" id="${question.id}"><div class="quiz-question-heading"><h2>Q${index + 1}. ${question.title}</h2><span class="quiz-points">${question.points} points</span></div><p class="quiz-difficulty">Difficulty: ${question.difficulty}</p><div class="quiz-prompt">${question.prompt}</div>${groupRows(question.rows).map(renderRowGroup).join("")}${renderDiff(question)}${renderRationales(question)}<div class="quiz-feedback" hidden></div></section>`).join("");

  function saveDraft() {
    const draft = {};
    new FormData(form).forEach((value, key) => { draft[key] = value; });
    try { localStorage.setItem(storageKey, JSON.stringify(draft)); } catch (_error) { /* The quiz also works without browser storage. */ }
  }

  function restoreDraft() {
    try {
      const draft = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (!draft) return;
      Object.entries(draft).forEach(([name, value]) => {
        const field = form.elements.namedItem(name);
        if (!field) return;
        if (field instanceof RadioNodeList) field.value = value;
        else if (field.type === "checkbox") field.checked = value === true || value === "on";
        else field.value = value;
      });
    } catch (_error) { /* Ignore unavailable storage or an invalid draft. */ }
  }

  function clearDraft() {
    try { localStorage.removeItem(storageKey); } catch (_error) { /* Storage is optional. */ }
  }

  function parseRanking(value, row) {
    const normalized = value.toUpperCase().replace(/\s+/g, "").replace(/＜/g, "<").replace(/＞/g, ">");
    const allowed = row.items.join("");
    const pattern = new RegExp(`^[${allowed}](?:[<>][${allowed}]){${row.items.length - 1}}$`);
    if (!pattern.test(normalized)) return null;
    const names = normalized.split(/[<>]/);
    if (new Set(names).size !== row.items.length) return null;
    if (normalized.includes("<") && normalized.includes(">")) return null;
    const ordered = normalized.includes(">") ? names.reverse() : names;
    return Object.fromEntries(ordered.map((name, index) => [name, index]));
  }

  function validateRows() {
    const rows = questions.flatMap((question) => question.rows);
    const missing = rows.filter((row) => row.kind === "ranking"
      ? !parseRanking(form.elements.namedItem(row.id).value, row)
      : form.querySelectorAll(`input[name="${row.id}"]:checked`).length !== 1);
    let message = "";
    let firstId;
    if (missing.length) {
      firstId = missing[0].id;
      message = missing[0].kind === "ranking"
        ? `In ${missing[0].id.replace(/^q(\d+)([a-z])$/, "Q$1($2)")}, rank ${missing[0].items.join(", ")} once each using only < or only >. Equality is not allowed.`
        : `Select exactly one answer in every row and complete the ranking. ${missing.length} ${missing.length === 1 ? "row is" : "rows are"} incomplete.`;
    } else {
      const groups = new Map();
      rows.filter((row) => row.uniqueGroup).forEach((row) => {
        if (!groups.has(row.uniqueGroup)) groups.set(row.uniqueGroup, []);
        groups.get(row.uniqueGroup).push(row);
      });
      for (const [name, group] of groups) {
        const values = group.map((row) => form.elements.namedItem(row.id).value);
        if (new Set(values).size !== values.length) {
          firstId = group[0].id;
          message = `Use each letter only once in ${name.replace(/^q(\d+)([a-z])$/, "Q$1($2)")}. Choose different letters for its matching rows.`;
          break;
        }
      }
    }
    validationError.textContent = message;
    validationError.hidden = !message;
    if (!message) return true;
    const first = document.getElementById(`row-${firstId}`);
    first?.scrollIntoView({ behavior: "smooth", block: "center" });
    first?.querySelector("input")?.focus({ preventScroll: true });
    return false;
  }

  const formatPoints = (value) => Number.isInteger(value) ? String(value) : value.toFixed(1);

  function gradeQuestion(question) {
    let points = 0;
    const details = [];
    question.rows.forEach((row) => {
      if (row.kind === "ranking") {
        const ranks = parseRanking(form.elements.namedItem(row.id).value, row);
        const correct = row.correctOrder.every((name, i) => ranks[name] === i);
        let correctPairs = 0;
        if (row.pairPoints) {
          row.correctOrder.forEach((a, i) => {
            row.correctOrder.slice(i + 1).forEach(b => { if (ranks[a] < ranks[b]) correctPairs += 1; });
          });
        }
        const earned = row.pairPoints ? Math.round(correctPairs * row.pairPoints * 10) / 10 : correct ? row.exact : 0;
        points += earned;
        details.push(`${row.label}: ${formatPoints(earned)}/${row.exact}${row.pairPoints ? ` (${correctPairs}/15 pairs correct)` : ""} — your answer: ${escapeHtml(form.elements.namedItem(row.id).value)}; answer: ${row.correctOrder.join(" &lt; ")}`);
      } else {
        const selected = Number(form.elements.namedItem(row.id).value);
        const earned = row.credits ? row.credits[selected] : selected === row.correct ? row.exact : 0;
        points += earned;
        const full = row.credits ? row.options.filter((_, i) => row.credits[i] === row.exact) : [row.options[row.correct]];
        details.push(`${row.label}: ${formatPoints(earned)}/${formatPoints(row.exact)} — your answer: ${row.options[selected]}; full-credit answer${full.length > 1 ? "s" : ""}: ${full.join(" or ")}`);
      }
    });
    return { points, details, status: points === question.points ? "correct" : points > 0 ? "partial" : "incorrect" };
  }

  function renderFeedback(question, grade) {
    const section = document.getElementById(question.id);
    const feedback = section.querySelector(".quiz-feedback");
    feedback.className = `quiz-feedback ${grade.status}`;
    feedback.innerHTML = `<h3>${formatPoints(grade.points)} / ${question.points} points</h3><ul>${grade.details.map((detail) => `<li>${detail}</li>`).join("")}</ul>${question.explanation}`;
    feedback.hidden = false;
    section.classList.add("is-graded");
    if (window.MathJax?.typesetPromise) window.MathJax.typesetPromise([feedback]);
  }

  form.addEventListener("change", saveDraft);
  form.addEventListener("input", saveDraft);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateRows() || !form.reportValidity()) return;
    if (!window.confirm("Submit now and reveal the complete answer key?")) return;
    let total = 0;
    questions.forEach((question) => {
      const grade = gradeQuestion(question);
      total += grade.points;
      renderFeedback(question, grade);
    });
    scoreElement.textContent = `${formatPoints(total)} / ${totalPoints} (${Math.round((total / totalPoints) * 100)}%)`;
    scoreSummary.textContent = "Review the explanations below and compare them with your assignment evidence and rationale. Q7 earns 0.8 points per correctly ordered pair and does not allow rationale credit.";
    form.querySelectorAll("input, textarea, button[type='submit']").forEach((control) => { control.disabled = true; });
    clearDraft();
    results.hidden = false;
    results.focus();
    results.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  resetButton.addEventListener("click", () => {
    if (!window.confirm("Reset every answer?")) return;
    form.reset();
    form.querySelectorAll("input, textarea, button[type='submit']").forEach((control) => { control.disabled = false; });
    document.querySelectorAll(".quiz-feedback").forEach((feedback) => { feedback.hidden = true; feedback.innerHTML = ""; });
    document.querySelectorAll(".quiz-question").forEach((section) => section.classList.remove("is-graded"));
    results.hidden = true;
    validationError.hidden = true;
    clearDraft();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  restoreDraft();
  if (!window.confirm("The quizzes are best taken after completing the assignment. You are not allowed any external information on these quizzes (model runs, cheat sheets, etc.). Are you sure you want to take the quiz?")) window.location.href = "index.html";
})();
