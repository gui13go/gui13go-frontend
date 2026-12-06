export type AlgorithmLevel = 'Core' | 'Intermediate' | 'Advanced'

export interface AlgorithmEntry {
  name: string
  description: string
  mechanism: string
  whenToUse: string
  pitfall: string
  level: AlgorithmLevel
}

export interface AlgorithmCategory {
  title: string
  color: string
  iconName: 'trending' | 'branch' | 'scatter' | 'cpu' | 'chart' | 'compass' | 'gamepad'
  items: AlgorithmEntry[]
}

export interface DecisionRule {
  scenario: string
  picks: string
  why: string
}

export const DECISION_GUIDE: DecisionRule[] = [
  {
    scenario: 'Tabular data (structured rows & columns)',
    picks: 'XGBoost, LightGBM, CatBoost, Random Forest',
    why: 'Tree ensembles dominate tabular benchmarks with minimal feature scaling.',
  },
  {
    scenario: 'Interpretable baseline or small dataset',
    picks: 'Linear / Logistic Regression, Ridge, Lasso, Decision Tree',
    why: 'Fast to train, low variance, and coefficients/splits are directly explainable.',
  },
  {
    scenario: 'Unlabeled data, clustering & visualization',
    picks: 'K-Means, DBSCAN, GMM, PCA, UMAP, t-SNE',
    why: 'Discover latent structure, compress dimensions, or project embeddings to 2D.',
  },
  {
    scenario: 'Text, vision, audio & generative AI',
    picks: 'Transformer, CNN, Diffusion, Mamba, RAG, LoRA',
    why: 'Deep architectures learn hierarchical representations directly from raw modalities.',
  },
  {
    scenario: 'Time series, state tracking & uncertainty',
    picks: 'ARIMA, Kalman Filter, HMM, Survival Analysis, MCMC',
    why: 'Explicitly model temporal dynamics, noisy observations, and posterior uncertainty.',
  },
  {
    scenario: 'Sequential decisions, routing & optimization',
    picks: 'A*, Dijkstra, Adam, Bayesian Optimization, PPO, MCTS',
    why: 'Find shortest paths, tune expensive black-box functions, or optimize long-term rewards.',
  },
]

export const ALGORITHM_CATEGORIES: AlgorithmCategory[] = [
  {
    title: 'Supervised Learning',
    color: '#3B82F6',
    iconName: 'trending',
    items: [
      {
        name: 'Linear Regression',
        description:
          'A fundamental statistical method that models the relationship between a scalar response and one or more explanatory variables using a linear function.',
        mechanism: 'y = β₀ + β₁x₁ + ... + βₙxₙ + ε  (minimizes Ordinary Least Squares)',
        whenToUse: 'Continuous target prediction when interpretability and linear relationships matter.',
        pitfall: 'Sensitive to outliers, multicollinearity, and non-linear relationships.',
        level: 'Core',
      },
      {
        name: 'Logistic Regression',
        description:
          'A statistical model used for binary classification tasks, estimating the probability that an input belongs to a certain class using the sigmoid function.',
        mechanism: 'P(y=1|x) = 1 / (1 + e⁻⁽ʷˣ⁺ᵇ⁾)  (optimizes log-loss / cross-entropy)',
        whenToUse: 'Fast, interpretable baseline for binary classification and calibrated probabilities.',
        pitfall: 'Assumes a linear decision boundary in feature space unless features are engineered.',
        level: 'Core',
      },
      {
        name: 'Ridge Regression',
        description:
          'A variation of linear regression that includes L2 regularization to prevent overfitting by penalizing large coefficients.',
        mechanism: 'Loss = MSE + λ Σ(βᵢ²)  (shrinks coefficients smoothly toward zero)',
        whenToUse: 'Multicollinear features where you want to keep all predictors with controlled variance.',
        pitfall: 'Never zeroes out coefficients completely, so it does not perform feature selection.',
        level: 'Core',
      },
      {
        name: 'Lasso Regression',
        description:
          'Linear regression with L1 regularization, which can shrink some coefficients to zero, effectively performing feature selection.',
        mechanism: 'Loss = MSE + λ Σ|βᵢ|  (produces sparse models)',
        whenToUse: 'High-dimensional datasets where only a subset of features truly drive the outcome.',
        pitfall: 'When features are highly correlated, Lasso arbitrarily picks one and drops the rest.',
        level: 'Core',
      },
      {
        name: 'Elastic Net',
        description:
          'A regularized regression method that linearly combines the L1 and L2 penalties of the Lasso and Ridge methods.',
        mechanism: 'Loss = MSE + λ₁ Σ|βᵢ| + λ₂ Σ(βᵢ²)',
        whenToUse: 'Correlated feature groups where pure Lasso drops too aggressively and pure Ridge is too dense.',
        pitfall: 'Requires tuning two hyperparameters (overall strength λ and L1/L2 mixing ratio α).',
        level: 'Intermediate',
      },
      {
        name: 'Support Vector Machine (SVM)',
        description:
          'A supervised learning model that finds the optimal hyperplane to separate classes in a high-dimensional space.',
        mechanism: 'Maximizes margin 2 / ||w|| with optional kernel trick (RBF, polynomial)',
        whenToUse: 'Medium-sized, high-dimensional datasets with clear margins (e.g., text or bioinformatics).',
        pitfall: 'Scales poorly to very large datasets (O(n²)–O(n³)) and requires careful feature scaling.',
        level: 'Intermediate',
      },
      {
        name: 'Naive Bayes',
        description:
          "A family of simple probabilistic classifiers based on applying Bayes' theorem with strong independence assumptions between the features.",
        mechanism: 'P(y|x₁...xₙ) ∝ P(y) Π P(xᵢ|y)',
        whenToUse: 'Ultra-fast text classification, spam filtering, and high-dimensional sparse baselines.',
        pitfall: 'Predicted probabilities are often poorly calibrated when features are correlated.',
        level: 'Core',
      },
      {
        name: 'K-Nearest Neighbors (KNN)',
        description:
          'A non-parametric, instance-based algorithm that classifies or predicts a point based on the majority vote or average of its k closest neighbors.',
        mechanism: 'ŷ = mode/mean({yᵢ : xᵢ ∈ Nₖ(x)}) using Euclidean, Manhattan, or Cosine distance',
        whenToUse: 'Simple non-linear baselines, recommendation lookups, and low-dimensional similarity search.',
        pitfall: 'Suffers from the curse of dimensionality and slow O(n) inference without ANN indexing.',
        level: 'Core',
      },
      {
        name: 'Decision Tree (CART)',
        description:
          'A flowchart-like model that recursively partitions feature space using threshold splits to maximize class purity or minimize variance.',
        mechanism: 'Splits minimize Gini impurity, Entropy (classification), or MSE (regression)',
        whenToUse: 'When human-readable if/else rules and handling mixed data types are top priorities.',
        pitfall: 'Prone to severe overfitting and high variance unless pruned or ensembled.',
        level: 'Core',
      },
    ],
  },
  {
    title: 'Ensemble & Tree Methods',
    color: '#10B981',
    iconName: 'branch',
    items: [
      {
        name: 'Random Forest',
        description:
          'An ensemble learning method that operates by constructing a multitude of decision trees at training time and outputting the class that is the mode of the classes.',
        mechanism: 'Bagging (bootstrap samples) + random feature subsets per split',
        whenToUse: 'Strong out-of-the-box tabular baseline that resists overfitting with minimal tuning.',
        pitfall: 'Cannot extrapolate beyond the training target range in regression and can be memory-heavy.',
        level: 'Core',
      },
      {
        name: 'Gradient Boosting Machine (GBM)',
        description:
          'An ensemble technique that builds models sequentially, with each new model attempting to correct the errors of the previous ones.',
        mechanism: 'Fₘ(x) = Fₘ₋₁(x) + η · hₘ(x)  (fits pseudo-residuals via gradient descent)',
        whenToUse: 'High-accuracy structured/tabular prediction when you can tune learning rate and depth.',
        pitfall: 'Can overfit noisy labels if too many trees are trained without early stopping.',
        level: 'Intermediate',
      },
      {
        name: 'XGBoost',
        description:
          'An optimized distributed gradient boosting library designed to be highly efficient, flexible, and portable.',
        mechanism: 'Second-order Taylor loss + L1/L2 leaf regularization + sparsity-aware splits',
        whenToUse: 'Competitive tabular ML, ranking, and production pipelines needing speed and accuracy.',
        pitfall: 'Many hyperparameters (max_depth, subsample, colsample, reg_lambda) need disciplined CV.',
        level: 'Intermediate',
      },
      {
        name: 'LightGBM',
        description:
          'A gradient boosting framework that uses tree-based learning algorithms, designed for distributed and efficient training.',
        mechanism: 'Histogram binning + leaf-wise tree growth + GOSS / EFB',
        whenToUse: 'Very large tabular datasets where fast training time and low memory usage are critical.',
        pitfall: 'Leaf-wise growth can overfit small datasets (<10k rows) unless max_depth/num_leaves are capped.',
        level: 'Intermediate',
      },
      {
        name: 'CatBoost',
        description:
          'A gradient boosting library with built-in support for categorical features.',
        mechanism: 'Ordered target statistics + oblivious (symmetric) decision trees',
        whenToUse: 'Datasets rich in high-cardinality categorical columns without heavy manual encoding.',
        pitfall: 'Slower to train on CPU than LightGBM for purely numerical datasets.',
        level: 'Intermediate',
      },
      {
        name: 'AdaBoost',
        description:
          'Adaptive Boosting; sequentially trains weak learners (often decision stumps) while increasing weights on previously misclassified examples.',
        mechanism: 'αₜ = ½ ln((1 − εₜ) / εₜ),  wᵢ ← wᵢ · exp(−αₜ yᵢ hₜ(xᵢ))',
        whenToUse: 'Clean binary classification tasks where simple weak learners can be combined effectively.',
        pitfall: 'Very sensitive to noisy data and outliers, which accumulate huge sample weights.',
        level: 'Core',
      },
      {
        name: 'Stacking (Stacked Generalization)',
        description:
          'A meta-ensemble technique that trains a second-level model (meta-learner) to combine out-of-fold predictions from diverse base models.',
        mechanism: 'Base models f₁...fₖ → out-of-fold predictions → meta-model g(f₁(x)...fₖ(x))',
        whenToUse: 'Squeezing maximum accuracy by blending genuinely diverse model families (e.g., GBDT + NN + Linear).',
        pitfall: 'Easy to leak target information if out-of-fold cross-validation is not strictly enforced.',
        level: 'Advanced',
      },
    ],
  },
  {
    title: 'Unsupervised & Reduction',
    color: '#F59E0B',
    iconName: 'scatter',
    items: [
      {
        name: 'K-Means Clustering',
        description:
          'A vector quantization method that partitions n observations into k clusters in which each observation belongs to the cluster with the nearest mean.',
        mechanism: 'Alternates assigning points to nearest centroid and recomputing centroids',
        whenToUse: 'Customer segmentation and fast clustering when clusters are roughly spherical.',
        pitfall: 'Requires choosing k upfront, sensitive to initialization (use k-means++), and fails on non-convex shapes.',
        level: 'Core',
      },
      {
        name: 'DBSCAN',
        description:
          'Density-Based Spatial Clustering of Applications with Noise; groups together closely packed points and marks points in low-density regions as outliers.',
        mechanism: 'Expands clusters from core points having ≥ minPts within radius ε',
        whenToUse: 'Arbitrarily shaped spatial clusters and automatic outlier detection without choosing k.',
        pitfall: 'Struggles when clusters have widely varying densities or in very high dimensions.',
        level: 'Intermediate',
      },
      {
        name: 'Hierarchical Clustering',
        description:
          'Builds a nested tree (dendrogram) of clusters either bottom-up (agglomerative) or top-down (divisive) using linkage criteria.',
        mechanism: 'Iteratively merges closest clusters (Ward, complete, average, or single linkage)',
        whenToUse: 'When you want to inspect cluster structure at multiple granularities without fixing k.',
        pitfall: 'O(n²–n³) time/memory makes it impractical for very large datasets.',
        level: 'Core',
      },
      {
        name: 'Gaussian Mixture Model (GMM)',
        description:
          'A probabilistic model assuming data is generated from a mixture of several Gaussian distributions with unknown parameters.',
        mechanism: 'Expectation-Maximization (EM) estimates weights πₖ, means μₖ, and covariances Σₖ',
        whenToUse: 'Soft clustering (cluster probabilities) and elliptical clusters of different sizes.',
        pitfall: 'Can converge to local optima or singular covariances if components collapse onto few points.',
        level: 'Intermediate',
      },
      {
        name: 'PCA (Principal Component Analysis)',
        description:
          'A dimensionality reduction technique that transforms a large set of variables into a smaller one that still contains most of the original information.',
        mechanism: 'Eigenvectors / SVD of the covariance matrix ordered by explained variance',
        whenToUse: 'Linear feature compression, noise reduction, and decorrelating inputs before modeling.',
        pitfall: 'Only captures linear variance and requires standardizing feature scales first.',
        level: 'Core',
      },
      {
        name: 'SVD (Singular Value Decomposition)',
        description:
          'A matrix factorization technique that decomposes any matrix into orthogonal singular vectors and singular values.',
        mechanism: 'A = U Σ Vᵀ  (low-rank approximation keeps top-k singular values)',
        whenToUse: 'Recommender systems (collaborative filtering), latent semantic analysis, and matrix compression.',
        pitfall: 'Standard SVD requires a dense matrix; sparse/missing entries need truncated or regularized variants.',
        level: 'Intermediate',
      },
      {
        name: 't-SNE',
        description:
          't-Distributed Stochastic Neighbor Embedding; a statistical method for visualizing high-dimensional data by giving each datapoint a location in a two- or three-dimensional map.',
        mechanism: 'Minimizes KL divergence between high-D Gaussian and low-D Student-t similarities',
        whenToUse: 'Exploratory 2D/3D visualization of local neighborhood structure in embeddings.',
        pitfall: 'Global distances and cluster sizes are not meaningful; results depend heavily on perplexity.',
        level: 'Intermediate',
      },
      {
        name: 'UMAP',
        description:
          'Uniform Manifold Approximation and Projection; a non-linear dimension reduction technique used for visualization and general dimensionality reduction.',
        mechanism: 'Constructs fuzzy simplicial set graph and optimizes low-D layout via cross-entropy',
        whenToUse: 'Faster than t-SNE while preserving more global structure; usable for downstream clustering.',
        pitfall: 'Non-deterministic without a fixed seed and can still distort global topology under extreme settings.',
        level: 'Intermediate',
      },
      {
        name: 'Isolation Forest',
        description:
          'An anomaly detection algorithm that isolates observations by randomly selecting a feature and a split value.',
        mechanism: 'Anomalies require fewer random splits → shorter average path length in trees',
        whenToUse: 'Unsupervised fraud detection, system telemetry spikes, and high-dimensional outliers.',
        pitfall: 'Axis-aligned splits can miss subtle local anomalies embedded inside dense clusters.',
        level: 'Intermediate',
      },
    ],
  },
  {
    title: 'Deep Learning & GenAI',
    color: '#8B5CF6',
    iconName: 'cpu',
    items: [
      {
        name: 'Transformer',
        description:
          'A deep learning architecture relying entirely on the attention mechanism to draw global dependencies between input and output.',
        mechanism: 'Multi-Head Self-Attention + Feed-Forward blocks + Positional Encoding',
        whenToUse: 'Modern LLMs, translation, multimodal models, and parallelizable sequence tasks.',
        pitfall: 'Standard self-attention scales O(n²) in sequence length for compute and KV-cache memory.',
        level: 'Core',
      },
      {
        name: 'Attention Mechanism',
        description:
          'A mechanism that allows neural networks to focus on specific parts of the input sequence when generating output.',
        mechanism: 'Attention(Q, K, V) = softmax(QKᵀ / √dₖ) · V',
        whenToUse: 'Modeling long-range token dependencies without recurrent bottlenecks.',
        pitfall: 'Without scaling by √dₖ, dot products grow large and push softmax into vanishing-gradient regions.',
        level: 'Core',
      },
      {
        name: 'FlashAttention',
        description:
          'An IO-aware exact attention algorithm that tiles Q, K, V blocks in fast GPU SRAM to avoid materializing the full N×N attention matrix in HBM.',
        mechanism: 'Block-wise online softmax + recomputation in backward pass → O(N) memory',
        whenToUse: 'Training and serving long-context Transformers at 2–4× higher speed with exact math.',
        pitfall: 'Hardware-specific kernel implementation; requires compatible GPUs and memory layouts.',
        level: 'Advanced',
      },
      {
        name: 'CNN (Convolutional Neural Network)',
        description:
          'A class of deep neural networks commonly applied to analyzing visual imagery using convolution operations.',
        mechanism: 'Learnable spatial filters + pooling layers → translation-equivariant features',
        whenToUse: 'Image classification, object detection, medical imaging, and spectrogram analysis.',
        pitfall: 'Limited receptive field in early layers and less effective at global reasoning than ViTs.',
        level: 'Core',
      },
      {
        name: 'LSTM (Long Short-Term Memory)',
        description:
          'A type of recurrent neural network (RNN) capable of learning order dependence in sequence prediction problems.',
        mechanism: 'Forget, input, and output gates regulate a persistent cell state',
        whenToUse: 'Streaming time-series and sequential data where lightweight recurrence is preferred.',
        pitfall: 'Sequential token-by-token processing prevents parallel training across time steps.',
        level: 'Intermediate',
      },
      {
        name: 'GAN (Generative Adversarial Network)',
        description:
          'A class of machine learning frameworks where two neural networks contest with each other in a game.',
        mechanism: 'Minimax game: Generator G fools Discriminator D until p_data ≈ p_G',
        whenToUse: 'Image synthesis, super-resolution, style transfer, and synthetic data generation.',
        pitfall: 'Notoriously unstable to train; prone to mode collapse and vanishing discriminator gradients.',
        level: 'Intermediate',
      },
      {
        name: 'Diffusion Models',
        description:
          'Generative models that learn to synthesize data by iteratively denoising a random Gaussian noise tensor back into a coherent sample.',
        mechanism: 'Forward process adds noise q(xₜ|xₜ₋₁); reverse U-Net/DiT predicts noise ε_θ(xₜ, t)',
        whenToUse: 'State-of-the-art image, video, audio, and molecular structure generation.',
        pitfall: 'Iterative sampling is slower than single-pass generators unless distilled (e.g., LCM/flow matching).',
        level: 'Advanced',
      },
      {
        name: 'Autoencoder',
        description:
          'A type of neural network used to learn efficient data codings in an unsupervised manner.',
        mechanism: 'Encoder z = f(x) → bottleneck latent space → Decoder x̂ = g(z)',
        whenToUse: 'Denoising, non-linear compression, representation learning, and anomaly scoring.',
        pitfall: 'If the bottleneck is too wide, the network memorizes the identity function without learning structure.',
        level: 'Core',
      },
      {
        name: 'Graph Neural Network (GNN)',
        description:
          'Neural architectures operating directly on graph-structured data by passing and aggregating messages between neighboring nodes.',
        mechanism: 'hᵥ⁽ˡ⁺¹⁾ = UPDATE(hᵥ⁽ˡ⁾, AGG({hᵤ⁽ˡ⁾ : u ∈ N(v)}))',
        whenToUse: 'Molecular property prediction, social networks, knowledge graphs, and fraud rings.',
        pitfall: 'Deep GNNs suffer from over-smoothing, where all node representations converge to the same vector.',
        level: 'Advanced',
      },
      {
        name: 'Mamba',
        description:
          'A state space model architecture offering linear-time scaling with sequence length.',
        mechanism: 'Selective State Space Models (S6) with input-dependent transitions',
        whenToUse: 'Ultra-long sequences (genomics, audio, long-context text) with O(n) inference.',
        pitfall: 'Fixed-size recurrent state can struggle on exact needle-in-a-haystack recall vs. full attention.',
        level: 'Advanced',
      },
      {
        name: 'RAG (Retrieval-Augmented Generation)',
        description:
          'A technique that enhances the accuracy and reliability of generative AI models with facts fetched from external sources.',
        mechanism: 'Query → Vector/Hybrid Retrieval → Grounded Context → LLM Generation',
        whenToUse: 'Up-to-date, domain-specific Q&A with citations and reduced hallucinations.',
        pitfall: 'Garbage-in, garbage-out: poor chunking or weak retrieval recall breaks downstream generation.',
        level: 'Core',
      },
      {
        name: 'LoRA (Low-Rank Adaptation)',
        description:
          'A parameter-efficient fine-tuning technique that freezes pre-trained model weights and injects trainable rank decomposition matrices.',
        mechanism: 'W′ = W₀ + ΔW = W₀ + B·A  (rank r ≪ d, drastically fewer trainable params)',
        whenToUse: 'Adapting large foundation models on consumer GPUs with swappable adapters.',
        pitfall: 'Less effective than full fine-tuning for teaching massive volumes of brand-new factual knowledge.',
        level: 'Intermediate',
      },
      {
        name: 'Mixture of Experts (MoE)',
        description:
          'A machine learning technique where multiple expert networks are used to divide a problem space into homogeneous regions.',
        mechanism: 'Gating router activates top-k expert FFNs per token (sparse compute)',
        whenToUse: 'Scaling total model capacity while keeping per-token inference FLOPs low.',
        pitfall: 'High VRAM footprint (all experts must reside in memory) and router load-balancing complexity.',
        level: 'Advanced',
      },
      {
        name: 'RLHF (Reinforcement Learning from Human Feedback)',
        description:
          "A technique that trains a reward model directly from human feedback and uses it to optimize an agent's policy via Reinforcement Learning.",
        mechanism: 'SFT → Preference Dataset → Reward Model → PPO / Policy Optimization',
        whenToUse: 'Aligning LLM helpfulness, safety, and tone with human preferences.',
        pitfall: 'Reward hacking (model exploits flaws in the reward model) and complex multi-model training.',
        level: 'Advanced',
      },
      {
        name: 'DPO (Direct Preference Optimization)',
        description:
          'An alignment method that optimizes an LLM directly on human preference pairs without training a separate reward model or running RL.',
        mechanism: 'Closed-form binary cross-entropy loss on log-probability ratios of chosen vs. rejected',
        whenToUse: 'Simpler, more stable alternative to RLHF for aligning models on preference datasets.',
        pitfall: 'Offline preference data can cause distribution shift if the policy drifts too far from the reference.',
        level: 'Advanced',
      },
      {
        name: 'Chain-of-Thought (CoT)',
        description:
          'A prompting technique enabling models to handle complex reasoning tasks by generating intermediate reasoning steps.',
        mechanism: 'Decomposes multi-step logic into explicit intermediate tokens before final answer',
        whenToUse: 'Math, multi-hop reasoning, planning, and debugging with LLMs.',
        pitfall: 'Increases token latency/cost and can still produce plausible-sounding but unfaithful rationales.',
        level: 'Core',
      },
      {
        name: 'Beam Search & Nucleus Sampling',
        description:
          'Decoding strategies for autoregressive models: Beam Search tracks top-k highest-probability sequences, while Nucleus (top-p) samples from the smallest probability mass ≥ p.',
        mechanism: 'Beam: argmax Σ log P(yₜ|y<ₜ)  |  Top-p: sample from smallest V′ where Σ P ≥ p',
        whenToUse: 'Beam search for translation/ASR; top-p + temperature for creative, diverse LLM generation.',
        pitfall: 'Beam search can yield repetitive generic text; high temperature/top-p can cause hallucinations.',
        level: 'Intermediate',
      },
    ],
  },
  {
    title: 'Statistics & Simulation',
    color: '#EC4899',
    iconName: 'chart',
    items: [
      {
        name: "Bayes' Theorem",
        description: 'A mathematical formula for determining conditional probability.',
        mechanism: 'P(A|B) = [P(B|A) · P(A)] / P(B)  (Posterior ∝ Likelihood × Prior)',
        whenToUse: 'Updating beliefs with new evidence, diagnostic testing, and Bayesian inference.',
        pitfall: 'Ignoring base rates (base-rate fallacy) leads to wildly misleading posterior estimates.',
        level: 'Core',
      },
      {
        name: 'Central Limit Theorem',
        description:
          'Establishes that the sum of independent random variables tends toward a normal distribution regardless of their original distribution.',
        mechanism: '√n (X̄ₙ − μ) / σ  →  N(0, 1)  as n → ∞',
        whenToUse: 'Foundation for confidence intervals, A/B testing, and hypothesis tests on means.',
        pitfall: 'Fails for heavy-tailed distributions with infinite variance (e.g., Cauchy) or tiny skewed samples.',
        level: 'Core',
      },
      {
        name: 'Normal Distribution',
        description:
          'Also known as the Gaussian distribution; a symmetric probability distribution where data near the mean are more frequent.',
        mechanism: 'N(μ, σ²): 68–95–99.7% of mass within 1, 2, and 3 standard deviations',
        whenToUse: 'Modeling measurement error, natural variation, and aggregate random sums.',
        pitfall: 'Real-world finance and web traffic often have fat tails where Gaussian assumptions underestimate risk.',
        level: 'Core',
      },
      {
        name: 'Poisson Distribution',
        description:
          'A discrete probability distribution expressing the probability of a given number of events occurring in a fixed interval of time or space.',
        mechanism: 'P(X = k) = (λᵏ e⁻λ) / k!  (mean = variance = λ)',
        whenToUse: 'Modeling rare count events: server requests/sec, defects, or arrivals.',
        pitfall: 'Assumes independent events and constant rate λ; overdispersed counts need Negative Binomial.',
        level: 'Core',
      },
      {
        name: 't-Test',
        description:
          'A statistical hypothesis test used to determine if there is a significant difference between the means of two groups.',
        mechanism: 't = (X̄₁ − X̄₂) / SE  (evaluated against Student-t distribution)',
        whenToUse: 'Comparing two groups (e.g., control vs. treatment in A/B experiments).',
        pitfall: 'Running multiple unadjusted t-tests inflates false positives; use Welch’s t-test for unequal variances.',
        level: 'Core',
      },
      {
        name: 'ANOVA (Analysis of Variance)',
        description:
          'A collection of statistical models and estimation procedures used to analyze the differences among group means.',
        mechanism: 'F = Between-group variance / Within-group variance',
        whenToUse: 'Testing whether 3 or more group means differ significantly at once.',
        pitfall: 'Only tells you *that* a difference exists; requires post-hoc tests (e.g., Tukey HSD) to see *which* groups differ.',
        level: 'Core',
      },
      {
        name: 'Chi-Square Test',
        description:
          'A statistical hypothesis test used in the analysis of contingency tables when sample sizes are large.',
        mechanism: 'χ² = Σ (Observed − Expected)² / Expected',
        whenToUse: 'Testing independence between categorical variables or goodness-of-fit.',
        pitfall: 'Unreliable when expected cell counts are < 5 (use Fisher’s exact test instead).',
        level: 'Core',
      },
      {
        name: 'A/B Testing & Power Analysis',
        description:
          'Controlled randomized experimentation paired with sample-size planning to detect a Minimum Detectable Effect (MDE) with desired statistical power.',
        mechanism: 'n ∝ (Z₁₋α/₂ + Z₁₋β)² · 2σ² / δ²  (typically α = 0.05, power 1−β = 0.80)',
        whenToUse: 'Measuring causal product, pricing, or model impact in production.',
        pitfall: 'Peeking early at p-values without sequential testing inflates false-positive rates dramatically.',
        level: 'Intermediate',
      },
      {
        name: 'Bootstrap Resampling',
        description:
          'A non-parametric method that estimates the sampling distribution of any statistic by repeatedly resampling the observed data with replacement.',
        mechanism: 'Draw B resamples of size n with replacement → compute empirical CI of θ̂*',
        whenToUse: 'Confidence intervals for medians, ratios, or ML metrics without closed-form formulas.',
        pitfall: 'Cannot fix a biased or non-representative original sample; fails on extreme order statistics.',
        level: 'Intermediate',
      },
      {
        name: 'ARIMA',
        description:
          'Autoregressive Integrated Moving Average; a generalization of the ARMA model for time series forecasting.',
        mechanism: 'ARIMA(p, d, q): AR(p) lags + d-th differencing + MA(q) error lags',
        whenToUse: 'Univariate time-series forecasting with trends when seasonality is absent or handled.',
        pitfall: 'Assumes stationarity after differencing and struggles with sudden regime shifts.',
        level: 'Intermediate',
      },
      {
        name: 'Kalman Filter',
        description:
          'An optimal recursive estimator that fuses noisy sensor measurements with a linear dynamical model to track hidden system states in real time.',
        mechanism: 'Predict state x̂ₜ|ₜ₋₁ → Update with Kalman Gain Kₜ weighting model vs. sensor noise',
        whenToUse: 'GPS navigation, robotics tracking, aerospace control, and real-time signal smoothing.',
        pitfall: 'Assumes linear dynamics and Gaussian noise (use Extended/Unscented Kalman or Particle Filters otherwise).',
        level: 'Advanced',
      },
      {
        name: 'Hidden Markov Model (HMM)',
        description:
          'A probabilistic sequence model where the system transitions between unobserved (hidden) states that emit observable outputs.',
        mechanism: 'Forward-Backward (inference), Viterbi (most likely path), Baum-Welch (EM training)',
        whenToUse: 'Regime detection, speech/bioinformatics sequence alignment, and discrete state modeling.',
        pitfall: 'First-order Markov assumption limits memory to only the immediately preceding state.',
        level: 'Intermediate',
      },
      {
        name: 'Markov Chain Monte Carlo (MCMC)',
        description:
          'A class of algorithms for sampling from a probability distribution by constructing a Markov chain.',
        mechanism: 'Metropolis-Hastings / Gibbs / HMC converges to target posterior π(θ)',
        whenToUse: 'Estimating complex Bayesian posteriors that cannot be solved analytically.',
        pitfall: 'Slow convergence and high autocorrelation if chains are not diagnosed (check R̂ and ESS).',
        level: 'Advanced',
      },
      {
        name: 'Survival Analysis',
        description:
          'A branch of statistics for analyzing the expected duration of time until one or more events happen.',
        mechanism: 'Kaplan-Meier curves & Cox Proportional Hazards handling censored data',
        whenToUse: 'Customer churn, hardware failure time, and clinical time-to-event studies.',
        pitfall: 'Ignoring right-censored observations (users who have not churned yet) severely biases estimates.',
        level: 'Intermediate',
      },
      {
        name: 'Monte Carlo Simulation',
        description:
          'A broad class of computational algorithms that rely on repeated random sampling to obtain numerical results.',
        mechanism: 'Draw N random scenarios → evaluate model → aggregate empirical distribution',
        whenToUse: 'Risk analysis, financial pricing, physics integration, and uncertainty quantification.',
        pitfall: 'Error shrinks slowly at O(1/√N), requiring large sample counts or variance-reduction tricks.',
        level: 'Core',
      },
    ],
  },
  {
    title: 'Optimization & Search',
    color: '#06B6D4',
    iconName: 'compass',
    items: [
      {
        name: 'Gradient Descent & Adam',
        description:
          'First-order iterative optimization algorithms that minimize a loss function by stepping opposite the gradient; Adam adds adaptive per-parameter momentum and variance scaling.',
        mechanism: 'θₜ₊₁ = θₜ − η · m̂ₜ / (√v̂ₜ + ε)  (with decoupled weight decay in AdamW)',
        whenToUse: 'Training neural networks and large-scale differentiable models.',
        pitfall: 'Learning rate schedules and warmup matter enormously; poor tuning causes divergence or flat minima.',
        level: 'Core',
      },
      {
        name: 'Bayesian Optimization',
        description:
          'A sample-efficient global optimization strategy that builds a probabilistic surrogate (e.g., Gaussian Process) and uses an acquisition function to pick the next point to evaluate.',
        mechanism: 'Fit surrogate p(f|D) → maximize Expected Improvement / UCB → evaluate & update',
        whenToUse: 'Hyperparameter tuning and expensive black-box experiments where each evaluation is costly.',
        pitfall: 'Standard GP surrogates scale poorly beyond ~20 dimensions or thousands of evaluations.',
        level: 'Advanced',
      },
      {
        name: 'Simulated Annealing',
        description:
          'A probabilistic metaheuristic inspired by metallurgy that escapes local optima by occasionally accepting worse solutions with a probability that decays over time.',
        mechanism: 'Accept ΔE > 0 with probability exp(−ΔE / T), cooling temperature T → 0',
        whenToUse: 'Combinatorial optimization (scheduling, routing, chip layout) with rugged landscapes.',
        pitfall: 'Cooling too fast traps the search in a local minimum; cooling too slow wastes compute.',
        level: 'Intermediate',
      },
      {
        name: 'Genetic Algorithms',
        description:
          'Evolutionary optimization methods that evolve a population of candidate solutions via selection, crossover, and mutation.',
        mechanism: 'Evaluate fitness → select parents → crossover & mutate → repeat generations',
        whenToUse: 'Non-differentiable, discrete, or multi-objective design spaces.',
        pitfall: 'Premature convergence if population diversity collapses; requires many fitness evaluations.',
        level: 'Intermediate',
      },
      {
        name: "Dijkstra's Algorithm",
        description:
          'A classic greedy graph algorithm that finds the shortest path from a source node to all other nodes in a graph with non-negative edge weights.',
        mechanism: 'Priority queue pops min-distance node u; relaxes edges (u, v): d[v] = min(d[v], d[u] + w)',
        whenToUse: 'Network routing, road maps, and exact shortest paths with non-negative weights.',
        pitfall: 'Fails with negative edge weights (use Bellman-Ford instead).',
        level: 'Core',
      },
      {
        name: 'A* Search',
        description:
          'An informed best-first graph search algorithm that finds optimal paths by combining exact cost-so-far with an admissible heuristic estimate to the goal.',
        mechanism: 'f(n) = g(n) + h(n)  (optimal if heuristic h(n) never overestimates true cost)',
        whenToUse: 'Game pathfinding, robotics motion planning, and large state-space navigation.',
        pitfall: 'Memory usage grows exponentially if the heuristic is weak; inadmissible h(n) breaks optimality.',
        level: 'Core',
      },
    ],
  },
  {
    title: 'Reinforcement Learning',
    color: '#F97316',
    iconName: 'gamepad',
    items: [
      {
        name: 'Q-Learning & DQN',
        description:
          'Model-free off-policy RL that learns the expected cumulative reward Q(s, a) of taking action a in state s; DQN approximates Q with a neural network.',
        mechanism: 'Q(s,a) ← Q(s,a) + α [r + γ max_a′ Q(s′,a′) − Q(s,a)]  (+ replay buffer in DQN)',
        whenToUse: 'Discrete action spaces (games, inventory control, resource scheduling).',
        pitfall: 'Overestimation bias (fixed by Double DQN) and does not natively handle continuous actions.',
        level: 'Intermediate',
      },
      {
        name: 'PPO (Proximal Policy Optimization)',
        description:
          'A policy-gradient RL algorithm that clips policy updates to a trust region so each training step improves performance without destabilizing behavior.',
        mechanism: 'Lᶜˡⁱᵖ = E[min(rₜ(θ)Âₜ, clip(rₜ(θ), 1−ε, 1+ε)Âₜ)]',
        whenToUse: 'Continuous control, robotics, game agents, and RLHF fine-tuning of LLMs.',
        pitfall: 'On-policy data collection is less sample-efficient than off-policy methods like SAC.',
        level: 'Advanced',
      },
      {
        name: 'Monte Carlo Tree Search (MCTS)',
        description:
          'A heuristic search algorithm that balances exploration and exploitation by building a search tree through repeated random or neural-guided rollouts.',
        mechanism: 'Selection (UCB1 / PUCT) → Expansion → Simulation → Backpropagation',
        whenToUse: 'Board games (AlphaGo/AlphaZero), planning, and tree-structured reasoning search.',
        pitfall: 'Requires a fast forward simulator of the environment to run many rollouts per move.',
        level: 'Advanced',
      },
      {
        name: 'Multi-Armed Bandits (UCB / Thompson)',
        description:
          'Online decision algorithms that dynamically allocate traffic across options to maximize cumulative reward while balancing exploration and exploitation.',
        mechanism: 'UCB: argmax(μ̂ᵢ + c√(ln t / nᵢ))  |  Thompson: sample θᵢ ~ Posterior(i)',
        whenToUse: 'Ad placement, dynamic recommendations, and adaptive experiments with fast feedback.',
        pitfall: 'Assumes stationary rewards unless discounted or contextual bandit variants are used.',
        level: 'Intermediate',
      },
    ],
  },
]

