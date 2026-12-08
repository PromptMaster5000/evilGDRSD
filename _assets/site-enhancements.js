(function () {
  var view = document.getElementById('view-menu');
  var menuTemplate = document.getElementById('gd-menu-tpl');
  var schoolsTemplate = document.getElementById('gd-schools-tpl');
  var schools = [
    ['Evil Groton-Dunstable Regional School District', 'index.html'],
    ['Evil Boutwell Early Childhood Center', 'o/becc/index.html'],
    ['Evil Florence Roche Elementary School', 'o/fres/index.html'],
    ['Evil Swallow Union Elementary School', 'o/sues/index.html'],
    ['Evil Groton-Dunstable Regional Middle School', 'o/gdrms/index.html'],
    ['Evil Groton-Dunstable Regional High School', 'o/gdrhs/index.html']
  ];
  var languages = [
    ['Español', 'es'],
    ['Português', 'pt'],
    ['Français', 'fr'],
    ['中文（简体）', 'zh-CN'],
    ['العربية', 'ar']
  ];

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function closest(element, selector) {
    while (element && element.nodeType === 1) {
      if (element.matches(selector)) return element;
      element = element.parentElement;
    }
    return null;
  }

  function setExpanded(selector, expanded) {
    all(selector).forEach(function (button) {
      button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  }

  function removeDropdown(selector, buttonSelector) {
    all(selector).forEach(function (dropdown) {
      if (dropdown.parentNode) dropdown.parentNode.removeChild(dropdown);
    });
    setExpanded(buttonSelector, false);
  }

  function closeSchools() {
    removeDropdown(
      '.header--dropdown-wrapper[data-testid="schools-menu"]',
      'button[data-testid="schools-button"]'
    );
  }

  function closeLanguages() {
    removeDropdown(
      '.header--dropdown-wrapper[data-testid="language-menu"]',
      'button[data-testid="language-button"]'
    );
  }

  function closeMenu() {
    if (view) {
      while (view.firstChild) view.removeChild(view.firstChild);
    }
    setExpanded('button[data-testid="menu-button"]', false);
  }

  function siteRoot() {
    var asset = document.querySelector('link[href*="_assets/"]');
    if (!asset) return '/';
    var path = new URL(asset.getAttribute('href'), document.baseURI).pathname;
    var marker = path.lastIndexOf('/_assets/');
    return marker >= 0 ? path.slice(0, marker + 1) : '/';
  }

  function openMenu() {
    if (!view || !menuTemplate) return;
    closeSchools();
    closeLanguages();
    closeMenu();
    view.appendChild(menuTemplate.content.cloneNode(true));
    setExpanded('button[data-testid="menu-button"]', true);
    all('ul[id$="-child-list"]', view).forEach(function (list) {
      list.style.display = 'none';
    });
    all('.arrow-box', view).forEach(function (box) {
      box.style.cursor = 'pointer';
    });
  }

  function createDropdown(button, testId, className, label) {
    var dropdown = document.createElement('div');
    dropdown.className = 'header--dropdown-wrapper site-header-dropdown ' + className;
    dropdown.setAttribute('data-testid', testId);
    dropdown.setAttribute('role', 'navigation');
    dropdown.setAttribute('aria-label', label);
    button.parentNode.classList.add('site-dropdown-anchor');
    button.parentNode.insertBefore(dropdown, button.nextSibling);
    return dropdown;
  }

  function addDropdownTitle(dropdown, title, className) {
    var heading = document.createElement('div');
    heading.className = className;
    heading.textContent = title;
    dropdown.appendChild(heading);
  }

  function translationSourceUrl() {
    var current = new URL(location.href);
    var isLocalHost = current.hostname === 'localhost' || current.hostname === '127.0.0.1';
    if (current.protocol !== 'file:' &&
        !current.hostname.endsWith('.translate.goog') &&
        !isLocalHost) {
      return current;
    }

    var root = new URL(siteRoot(), current);
    var route = current.pathname.slice(root.pathname.length);
    var source = new URL('https://evilgdrsd.org/');
    source.pathname = '/' + route;
    current.searchParams.forEach(function (value, key) {
      if (!key.startsWith('_x_tr_')) source.searchParams.append(key, value);
    });
    source.hash = current.hash;
    return source;
  }

  function toggleSchools(button) {
    var wasOpen = button.getAttribute('aria-expanded') === 'true';
    closeSchools();
    closeLanguages();
    if (wasOpen) return;
    if (schoolsTemplate) {
      button.parentNode.insertBefore(schoolsTemplate.content.cloneNode(true), button.nextSibling);
      button.setAttribute('aria-expanded', 'true');
      return;
    }

    var dropdown = createDropdown(button, 'schools-menu', 'site-schools-dropdown', 'Schools');
    schools.forEach(function (school) {
      var link = document.createElement('a');
      link.className = 'site-dropdown-link';
      link.href = siteRoot() + school[1];
      link.textContent = school[0];
      dropdown.appendChild(link);
    });
    button.setAttribute('aria-expanded', 'true');
  }

  function toggleLanguages(button) {
    var wasOpen = button.getAttribute('aria-expanded') === 'true';
    closeLanguages();
    closeSchools();
    if (wasOpen) return;

    var dropdown = createDropdown(button, 'language-menu', 'site-language-dropdown', 'Translate site');
    addDropdownTitle(dropdown, 'Translate this page', 'site-dropdown-title');
    var description = document.createElement('p');
    description.className = 'site-translate-notice';
    description.textContent = 'Choose a language to open a translated version in a new tab.';
    dropdown.appendChild(description);
    var sourceUrl = translationSourceUrl();
    languages.forEach(function (language) {
      var translatedUrl = new URL('https://translate.google.com/translate');
      translatedUrl.searchParams.set('sl', 'en');
      translatedUrl.searchParams.set('tl', language[1]);
      translatedUrl.searchParams.set('u', sourceUrl.href);
      var link = document.createElement('a');
      link.className = 'site-dropdown-link';
      link.href = translatedUrl.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = language[0];
      dropdown.appendChild(link);
    });
    button.setAttribute('aria-expanded', 'true');
  }

  function toggleSubmenu(box) {
    var arrow = box.querySelector('.parent-arrow');
    var list = box.parentNode && box.parentNode.querySelector('ul[id$="-child-list"]');
    if (!list) return;
    var open = list.style.display !== 'none';
    list.style.display = open ? 'none' : 'block';
    if (arrow) arrow.setAttribute('aria-expanded', open ? 'false' : 'true');
  }

  function hideUnavailablePagination() {
    all('nav[aria-label="Pagination Navigation"]').forEach(function (nav) {
      var current = new URL(location.href);
      current.hash = '';
      var links = all('a[href]', nav).filter(function (link) {
        return link.getAttribute('aria-disabled') !== 'true' &&
          !link.classList.contains('disabled');
      });
      var hasLocalPage = links.some(function (link) {
        var target = new URL(link.getAttribute('href'), location.href);
        return target.pathname !== current.pathname || target.search !== current.search;
      });
      if (hasLocalPage) return;

      var note = document.createElement('p');
      note.className = 'site-local-pagination-note';
      note.textContent = 'Additional pages are not included in this local copy.';
      nav.parentNode.replaceChild(note, nav);
    });
  }

  function initializeStaffDirectory() {
    var search = document.querySelector('input[placeholder="search..."]');
    var cards = all('[data-testid="staff-card"]');
    if (!search || !cards.length) return;

    var filterButton = document.getElementById('filter-trigger-departments');
    var departmentFilter = null;
    if (filterButton) {
      departmentFilter = document.createElement('select');
      departmentFilter.className = 'filter-input site-directory-select';
      departmentFilter.setAttribute('aria-label', 'Filter by department');
      var allDepartments = document.createElement('option');
      allDepartments.value = '';
      allDepartments.textContent = 'All departments';
      departmentFilter.appendChild(allDepartments);

      var departments = cards.map(function (card) {
        var department = card.querySelector('.department');
        return department ? department.textContent.trim() : '';
      }).filter(function (department, index, list) {
        return department && list.indexOf(department) === index;
      }).sort();

      departments.forEach(function (department) {
        var option = document.createElement('option');
        option.value = department;
        option.textContent = department;
        departmentFilter.appendChild(option);
      });

      filterButton.hidden = true;
      filterButton.parentNode.insertBefore(departmentFilter, filterButton.nextSibling);
    }

    var wrappers = cards.map(function (card) {
      return card.closest('.page-container-item');
    }).filter(function (wrapper, index, list) {
      return wrapper && list.indexOf(wrapper) === index;
    });
    var pageContainer = cards[0].closest('.page-container');
    var emptyState = document.createElement('p');
    emptyState.className = 'site-local-empty-state';
    emptyState.textContent = 'No staff match these filters.';
    emptyState.hidden = true;
    var pagination = pageContainer && pageContainer.querySelector('nav[aria-label="Pagination Navigation"]');
    if (pageContainer) {
      pageContainer.insertBefore(emptyState, pagination || null);
    }

    var status = document.querySelector('.sr-only[aria-live="polite"]');
    function update() {
      var query = search.value.trim().toLowerCase();
      var department = departmentFilter ? departmentFilter.value : '';
      var visible = 0;

      cards.forEach(function (card) {
        var cardDepartment = card.querySelector('.department');
        var matchesDepartment = !department ||
          (cardDepartment && cardDepartment.textContent.trim() === department);
        var matchesQuery = !query || card.textContent.toLowerCase().indexOf(query) >= 0;
        var matches = matchesDepartment && matchesQuery;
        card.classList.toggle('site-filter-hidden', !matches);
        if (matches) visible += 1;
      });

      wrappers.forEach(function (wrapper) {
        var visibleCard = all('[data-testid="staff-card"]', wrapper).some(function (card) {
          return !card.classList.contains('site-filter-hidden');
        });
        wrapper.classList.toggle('site-filter-hidden', !visibleCard);
      });

      emptyState.hidden = visible > 0;
      if (status) {
        status.textContent = 'Showing ' + visible + ' of ' + cards.length + ' staff members.';
      }
    }

    search.addEventListener('input', update);
    if (departmentFilter) departmentFilter.addEventListener('change', update);
    update();
  }

  function initializeLiveFeed() {
    var filterButton = document.getElementById('filter-trigger-live-feed');
    var posts = all('.page-container-item[id]');
    if (filterButton && posts.length) {
      var search = document.createElement('input');
      search.type = 'search';
      search.className = 'filter-input site-feed-search';
      search.placeholder = 'Search posts...';
      search.setAttribute('aria-label', 'Search live feed posts');
      filterButton.hidden = true;
      filterButton.parentNode.insertBefore(search, filterButton.nextSibling);

      var emptyState = document.createElement('p');
      emptyState.className = 'site-local-empty-state';
      emptyState.textContent = 'No posts match your search.';
      emptyState.hidden = true;
      var container = posts[0].closest('.page-container');
      var pagination = container && container.querySelector('nav[aria-label="Pagination Navigation"]');
      if (container) container.insertBefore(emptyState, pagination || null);

      search.addEventListener('input', function () {
        var query = search.value.trim().toLowerCase();
        var visible = 0;
        posts.forEach(function (post) {
          var matches = !query || post.textContent.toLowerCase().indexOf(query) >= 0;
          post.classList.toggle('site-filter-hidden', !matches);
          if (matches) visible += 1;
        });
        emptyState.hidden = visible > 0;
      });
    }

    all('[data-testid="live-feed-content"]').forEach(function (post) {
      var describedBy = post.getAttribute('aria-describedby') || '';
      var postId = describedBy.match(/LF-(\d+)/);
      if (!postId) return;
      var feedUrl = new URL('live-feed/index.html', location.href);
      feedUrl.hash = postId[1];
      all('a[aria-label*="post"]', post).forEach(function (link) {
        link.href = feedUrl.href;
      });
    });
  }

  function initializeDocumentLinks() {
    if (!document.documentElement.classList.contains('evilgdrsd-theme')) return;
    if (/\/embed\/?$/.test(location.pathname)) return;

    all('a[href]').forEach(function (link) {
      var source = link.getAttribute('href');
      if (!source || /^(#|data:|javascript:|mailto:|tel:)/i.test(source)) return;

      var url = new URL(source, document.baseURI);
      var host = url.hostname.toLowerCase();
      var path = url.pathname.toLowerCase();
      var localOrigin = new URL(document.baseURI).origin;
      if (url.origin === localOrigin &&
          /\/embed\/index\.html$/.test(path) &&
          url.searchParams.has('url')) {
        var existingEmbedUrl = new URL('embed/', new URL(siteRoot(), document.baseURI));
        existingEmbedUrl.searchParams.set('url', url.searchParams.get('url'));
        link.href = existingEmbedUrl.href;
        return;
      }
      if (/\/embed\/?$/.test(path)) return;

      var label = link.textContent.toLowerCase();
      var isDocument = /\.(pdf|docx?|pptx?|xlsx?|mp4)$/i.test(path) ||
        (host === 'docs.google.com' &&
          /^\/(document|presentation|spreadsheets|drawings)\//.test(path)) ||
        (host === 'drive.google.com' && /^\/(file|open)\//.test(path));
      var isDocumentShortLink =
        /^(aptg\.co|www\.aptg\.co|5il\.co|www\.5il\.co)$/.test(host) &&
        /\b(pdf|document|handbook|calendar)\b/.test(label);

      if (!isDocument && !isDocumentShortLink) return;

      var embedUrl = new URL('embed/', new URL(siteRoot(), document.baseURI));
      embedUrl.searchParams.set('url', url.href);
      link.href = embedUrl.href;
    });
  }

  function articleSlug(title) {
    return 'story-' + title.toLowerCase()
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function initializeNewsArticleLinks() {
    var routes = window.EvilGDRSDArticleRoutes || {};
    var imageRoutes = window.EvilGDRSDArticleImageRoutes || {};
    var sectionMatch = location.pathname.match(/\/o\/([^/]+)\//);
    var sectionRoutes = sectionMatch && routes[sectionMatch[1]];
    var articleRoutes = sectionRoutes || routes.district || {};
    var sectionImageRoutes = sectionMatch && imageRoutes[sectionMatch[1]];
    sectionImageRoutes = sectionImageRoutes || imageRoutes.district || {};
    all('.news-image-title-link').forEach(function (link) {
      var image = link.querySelector('.news-image img');
      var imageUrl = image && new URL(image.getAttribute('src'), document.baseURI).href;
      var route = imageUrl && sectionImageRoutes[imageUrl];
      var title = link.querySelector('.news-title');
      if (title) {
        title = title.cloneNode(true);
        all('.news-snippet', title).forEach(function (snippet) {
          snippet.parentNode.removeChild(snippet);
        });
      }
      var text = title ? title.textContent.trim() : link.textContent.trim();
      route = route || articleRoutes[articleSlug(text)];
      if (!route) return;
      link.href = new URL(route, new URL(siteRoot(), document.baseURI)).href;
    });
  }

  function initializeEvilGdrsdTheme() {
    document.documentElement.classList.add('evilgdrsd-theme');
    document.documentElement.style.filter = 'invert(1)';
  }

  function enhanceLocalContent() {
    hideUnavailablePagination();
    initializeStaffDirectory();
    initializeLiveFeed();
    initializeNewsArticleLinks();
    initializeDocumentLinks();
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    var button = closest(target, 'button[data-testid="menu-button"]');
    if (button) {
      event.preventDefault();
      event.stopPropagation();
      if (view && view.querySelector('.menu-container')) closeMenu();
      else openMenu();
      return;
    }

    button = closest(target, 'button[data-testid="schools-button"]');
    if (button) {
      event.preventDefault();
      event.stopPropagation();
      toggleSchools(button);
      return;
    }

    button = closest(target, 'button[data-testid="language-button"]');
    if (button) {
      event.preventDefault();
      event.stopPropagation();
      toggleLanguages(button);
      return;
    }

    if (closest(target, '.close-menu')) {
      closeMenu();
      return;
    }
    button = closest(target, '#view-menu .arrow-box');
    if (button) {
      toggleSubmenu(button);
      return;
    }
    if (!closest(target, '.header--dropdown-wrapper')) {
      closeSchools();
      closeLanguages();
    }
  }, true);

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeMenu();
      closeSchools();
      closeLanguages();
    }
  });

  initializeEvilGdrsdTheme();
  enhanceLocalContent();
})();
