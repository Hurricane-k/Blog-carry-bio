export const messages = {
  zh: {
    homeTitle: '首页',
    nav: { home: 'Home', writing: 'Writing', publications: 'Publications', about: 'About' },
    skip: '跳到正文', footer: '留一点空间，给还没想好的事情。',
    latest: '最近的文字', allWriting: '全部文章', writing: '文字与记录', writingIntro: '研究里的发现，学习中的记录，还有一些尚未成形的想法。',
    example: '示例文章', placeholder: '待补充', publications: '论文', projects: '项目',
    noPublications: '论文列表会陆续整理在这里。', noProjects: '项目与实验会陆续整理在这里。',
    noPosts: '这里还很安静。第一篇文章，慢慢来。', back: '返回 Writing', elsewhere: '也可以在这里找到我',
    articleNavigation: '文章导航', previousPost: '上一篇', nextPost: '下一篇',
    untranslated: '本文暂无中文译文。以下保留英文原文。', original: '英文原文',
    words: '个人网站', researchLink: '查看研究', aboutLink: '更多关于我'
  },
  en: {
    homeTitle: 'Home',
    nav: { home: 'Home', writing: 'Writing', publications: 'Publications', about: 'About' },
    skip: 'Skip to content', footer: 'A little room for things still taking shape.',
    latest: 'Recent writing', allWriting: 'All writing', writing: 'Writing & notes', writingIntro: 'Observations from research, things learned along the way, and ideas still taking shape.',
    example: 'Example article', placeholder: 'To be added', publications: 'Publications', projects: 'Projects',
    noPublications: 'Publications will be collected here over time.', noProjects: 'Projects and experiments will be collected here over time.',
    noPosts: 'A quiet space for now. The first piece will come in its own time.', back: 'Back to Writing', elsewhere: 'Find me elsewhere',
    articleNavigation: 'Article navigation', previousPost: 'Previous post', nextPost: 'Next post',
    untranslated: 'An English translation is not available yet. The Chinese original follows.', original: 'Chinese original',
    words: 'Personal website', researchLink: 'Explore research', aboutLink: 'More about me'
  }
};

export const route = (lang, page = 'home') => `/${lang}/${page === 'home' ? '' : `${page}/`}`;
